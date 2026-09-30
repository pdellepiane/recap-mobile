import AVFoundation
import CoreMedia
import ExpoModulesCore
import UIKit

final class RecapStoryVideoException: Exception {
  private let detail: String

  init(_ detail: String) {
    self.detail = detail
    super.init()
  }

  override var reason: String {
    detail
  }
}

/// Records a live view into an H.264 mp4 by drawing its hierarchy on every display frame.
/// Must be created, started, stopped and cancelled on the main thread.
final class RecapStoryViewRecorder: NSObject {
  private let view: UIView
  private let outputURL: URL
  private let fps: Int
  private let width: Int
  private let height: Int
  private let scale: CGFloat
  private let writer: AVAssetWriter
  private let input: AVAssetWriterInput
  private let adaptor: AVAssetWriterInputPixelBufferAdaptor
  private let colorSpace = CGColorSpaceCreateDeviceRGB()
  private var displayLink: CADisplayLink?
  private var startTime: CFTimeInterval = -1
  private var lastTime = CMTime.invalid
  private var framesWritten = 0

  init(view: UIView, outputPath: String, maxWidth: Int, fps: Int) throws {
    let bounds = view.bounds
    guard bounds.width >= 16, bounds.height >= 16 else {
      throw RecapStoryVideoException("The recap view is not laid out")
    }
    let nativeWidth = Int((bounds.width * UIScreen.main.scale).rounded())
    let videoWidth = RecapStoryViewRecorder.even(min(max(16, maxWidth), nativeWidth))
    let videoScale = CGFloat(videoWidth) / bounds.width
    let videoHeight = RecapStoryViewRecorder.even(Int((bounds.height * videoScale).rounded()))
    let frameRate = min(60, max(12, fps))
    let url = RecapStoryViewRecorder.fileURL(outputPath)
    try? FileManager.default.removeItem(at: url)

    let assetWriter = try AVAssetWriter(outputURL: url, fileType: .mp4)
    let writerInput = AVAssetWriterInput(
      mediaType: .video,
      outputSettings: [
        AVVideoCodecKey: AVVideoCodecType.h264,
        AVVideoWidthKey: videoWidth,
        AVVideoHeightKey: videoHeight,
        AVVideoCompressionPropertiesKey: [
          AVVideoAverageBitRateKey: 12_000_000,
          AVVideoExpectedSourceFrameRateKey: frameRate,
          AVVideoMaxKeyFrameIntervalKey: frameRate,
          AVVideoAllowFrameReorderingKey: false,
        ],
      ]
    )
    writerInput.expectsMediaDataInRealTime = true
    guard assetWriter.canAdd(writerInput) else {
      throw RecapStoryVideoException("Could not add a video track")
    }
    assetWriter.add(writerInput)

    self.view = view
    self.outputURL = url
    self.fps = frameRate
    self.width = videoWidth
    self.height = videoHeight
    self.scale = videoScale
    self.writer = assetWriter
    self.input = writerInput
    self.adaptor = AVAssetWriterInputPixelBufferAdaptor(
      assetWriterInput: writerInput,
      sourcePixelBufferAttributes: [
        kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA,
        kCVPixelBufferWidthKey as String: videoWidth,
        kCVPixelBufferHeightKey as String: videoHeight,
        kCVPixelBufferCGBitmapContextCompatibilityKey as String: true,
      ]
    )
    super.init()
  }

  func start() throws {
    guard writer.startWriting() else {
      throw RecapStoryVideoException(writer.error?.localizedDescription ?? "Could not start writing video")
    }
    writer.startSession(atSourceTime: .zero)
    let link = CADisplayLink(target: self, selector: #selector(onFrame(_:)))
    let rate = Float(fps)
    link.preferredFrameRateRange = CAFrameRateRange(minimum: rate, maximum: rate, preferred: rate)
    link.add(to: .main, forMode: .common)
    displayLink = link
  }

  func stop(completion: @escaping (Result<String, Error>) -> Void) {
    displayLink?.invalidate()
    displayLink = nil
    guard framesWritten > 0, lastTime.isValid else {
      cancel()
      completion(.failure(RecapStoryVideoException("No frames were recorded")))
      return
    }
    let frame = CMTime(value: 1, timescale: CMTimeScale(fps))
    input.markAsFinished()
    writer.endSession(atSourceTime: CMTimeAdd(lastTime, frame))
    writer.finishWriting { [writer, outputURL] in
      DispatchQueue.main.async {
        if writer.status == .completed {
          completion(.success(outputURL.absoluteString))
        } else {
          try? FileManager.default.removeItem(at: outputURL)
          completion(.failure(RecapStoryVideoException(
            writer.error?.localizedDescription ?? "Could not finish the video"
          )))
        }
      }
    }
  }

  func cancel() {
    displayLink?.invalidate()
    displayLink = nil
    if writer.status == .writing {
      writer.cancelWriting()
    }
    try? FileManager.default.removeItem(at: outputURL)
  }

  @objc private func onFrame(_ link: CADisplayLink) {
    if startTime < 0 {
      startTime = link.timestamp
    }
    let time = CMTime(seconds: link.timestamp - startTime, preferredTimescale: 600)
    if lastTime.isValid && CMTimeCompare(time, lastTime) <= 0 {
      return
    }
    guard writer.status == .writing, input.isReadyForMoreMediaData, let buffer = drawFrame() else {
      return
    }
    if adaptor.append(buffer, withPresentationTime: time) {
      lastTime = time
      framesWritten += 1
    }
  }

  private func drawFrame() -> CVPixelBuffer? {
    guard let pool = adaptor.pixelBufferPool else {
      return nil
    }
    var pixelBuffer: CVPixelBuffer?
    guard CVPixelBufferPoolCreatePixelBuffer(nil, pool, &pixelBuffer) == kCVReturnSuccess,
          let buffer = pixelBuffer
    else {
      return nil
    }
    CVPixelBufferLockBaseAddress(buffer, [])
    defer { CVPixelBufferUnlockBaseAddress(buffer, []) }
    guard
      let base = CVPixelBufferGetBaseAddress(buffer),
      let context = CGContext(
        data: base,
        width: width,
        height: height,
        bitsPerComponent: 8,
        bytesPerRow: CVPixelBufferGetBytesPerRow(buffer),
        space: colorSpace,
        bitmapInfo: CGBitmapInfo.byteOrder32Little.rawValue | CGImageAlphaInfo.premultipliedFirst.rawValue
      )
    else {
      return nil
    }
    context.setFillColor(view.backgroundColor?.cgColor ?? UIColor.black.cgColor)
    context.fill(CGRect(x: 0, y: 0, width: width, height: height))
    // UIKit draws top-left-origin; the bitmap context is bottom-left-origin.
    context.translateBy(x: 0, y: CGFloat(height))
    context.scaleBy(x: scale, y: -scale)
    UIGraphicsPushContext(context)
    view.drawHierarchy(in: view.bounds, afterScreenUpdates: false)
    UIGraphicsPopContext()
    return buffer
  }

  private static func even(_ value: Int) -> Int {
    let clamped = min(1920, max(16, value))
    return clamped - clamped % 2
  }

  private static func fileURL(_ path: String) -> URL {
    if path.hasPrefix("file://"), let url = URL(string: path) {
      return url
    }
    return URL(fileURLWithPath: path)
  }
}
