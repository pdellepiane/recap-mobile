import AVFoundation
import CoreMedia
import ExpoModulesCore
import ImageIO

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

enum RecapStoryVideoEncoder {
  static func write(
    imagePaths: [String],
    outputPath: String,
    width: Int,
    height: Int,
    frameDurationMs: Int
  ) throws {
    let durationMs = min(20_000, max(500, frameDurationMs))
    let urls = imagePaths.map(fileURL)
    guard let firstURL = urls.first, let probe = loadImage(firstURL, maxPixel: 4096) else {
      throw RecapStoryVideoException("No photo frames to encode")
    }
    let videoSize = fittedVideoSize(image: probe, requestedWidth: width, requestedHeight: height)
    let videoWidth = videoSize.0
    let videoHeight = videoSize.1
    if urls.isEmpty || videoWidth < 16 || videoHeight < 16 {
      throw RecapStoryVideoException("No photo frames to encode")
    }

    let outputURL = fileURL(outputPath)
    try? FileManager.default.removeItem(at: outputURL)

    let writer = try AVAssetWriter(outputURL: outputURL, fileType: .mp4)
    let settings: [String: Any] = [
      AVVideoCodecKey: AVVideoCodecType.h264,
      AVVideoWidthKey: videoWidth,
      AVVideoHeightKey: videoHeight,
      AVVideoCompressionPropertiesKey: [
        AVVideoAverageBitRateKey: 5_000_000,
        AVVideoAllowFrameReorderingKey: false,
        AVVideoMaxKeyFrameIntervalKey: 1,
      ],
    ]
    let input = AVAssetWriterInput(mediaType: .video, outputSettings: settings)
    input.expectsMediaDataInRealTime = false
    let adaptor = AVAssetWriterInputPixelBufferAdaptor(
      assetWriterInput: input,
      sourcePixelBufferAttributes: [
        kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA,
        kCVPixelBufferWidthKey as String: videoWidth,
        kCVPixelBufferHeightKey as String: videoHeight,
        kCVPixelBufferCGImageCompatibilityKey as String: true,
        kCVPixelBufferCGBitmapContextCompatibilityKey as String: true,
      ]
    )
    guard writer.canAdd(input) else {
      throw RecapStoryVideoException("Could not add a video track")
    }
    writer.add(input)
    guard writer.startWriting() else {
      throw RecapStoryVideoException(writer.error?.localizedDescription ?? "Could not start writing video")
    }
    writer.startSession(atSourceTime: .zero)

    let timescale: CMTimeScale = 1000
    var written = 0
    for url in urls {
      guard let image = loadImage(url, maxPixel: max(videoWidth, videoHeight) * 2) else {
        throw RecapStoryVideoException("Could not read a photo frame")
      }
      guard waitUntilReady(input) else {
        throw RecapStoryVideoException(writer.error?.localizedDescription ?? "Video encoder stalled")
      }
      guard let buffer = makePixelBuffer(width: videoWidth, height: videoHeight) else {
        throw RecapStoryVideoException("Could not allocate a video frame")
      }
      guard draw(image: image, into: buffer, width: videoWidth, height: videoHeight) else {
        throw RecapStoryVideoException("Could not draw a photo frame")
      }
      let time = CMTime(value: CMTimeValue(written * durationMs), timescale: timescale)
      guard adaptor.append(buffer, withPresentationTime: time) else {
        throw RecapStoryVideoException(writer.error?.localizedDescription ?? "Could not append a video frame")
      }
      written += 1
    }

    if written == 0 {
      throw RecapStoryVideoException("No photo frames to encode")
    }

    let end = CMTime(value: CMTimeValue(written * durationMs), timescale: timescale)
    writer.endSession(atSourceTime: end)
    input.markAsFinished()

    let finished = DispatchSemaphore(value: 0)
    writer.finishWriting {
      finished.signal()
    }
    finished.wait()

    if writer.status != .completed {
      try? FileManager.default.removeItem(at: outputURL)
      throw RecapStoryVideoException(writer.error?.localizedDescription ?? "Could not finish the video")
    }
  }

  private static func evenDimension(_ value: Int) -> Int {
    let clamped = min(1920, max(0, value))
    return clamped - clamped % 2
  }

  private static func fileURL(_ path: String) -> URL {
    if path.hasPrefix("file://"), let url = URL(string: path) {
      return url
    }
    return URL(fileURLWithPath: path)
  }

  private static func waitUntilReady(_ input: AVAssetWriterInput) -> Bool {
    let deadline = Date().addingTimeInterval(8)
    while !input.isReadyForMoreMediaData {
      if Date() > deadline {
        return false
      }
      Thread.sleep(forTimeInterval: 0.01)
    }
    return true
  }

  private static func loadImage(_ url: URL, maxPixel: Int) -> CGImage? {
    guard let source = CGImageSourceCreateWithURL(url as CFURL, nil) else {
      return nil
    }
    let options: [CFString: Any] = [
      kCGImageSourceCreateThumbnailFromImageAlways: true,
      kCGImageSourceCreateThumbnailWithTransform: true,
      kCGImageSourceThumbnailMaxPixelSize: maxPixel,
    ]
    return CGImageSourceCreateThumbnailAtIndex(source, 0, options as CFDictionary)
      ?? CGImageSourceCreateImageAtIndex(source, 0, nil)
  }

  private static func makePixelBuffer(width: Int, height: Int) -> CVPixelBuffer? {
    var buffer: CVPixelBuffer?
    let attrs: [CFString: Any] = [
      kCVPixelBufferCGImageCompatibilityKey: true,
      kCVPixelBufferCGBitmapContextCompatibilityKey: true,
    ]
    let status = CVPixelBufferCreate(
      kCFAllocatorDefault,
      width,
      height,
      kCVPixelFormatType_32BGRA,
      attrs as CFDictionary,
      &buffer
    )
    guard status == kCVReturnSuccess else {
      return nil
    }
    return buffer
  }

  private static func draw(image: CGImage, into buffer: CVPixelBuffer, width: Int, height: Int) -> Bool {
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
        space: CGColorSpaceCreateDeviceRGB(),
        bitmapInfo: CGBitmapInfo.byteOrder32Little.rawValue | CGImageAlphaInfo.premultipliedFirst.rawValue
      )
    else {
      return false
    }

    let bounds = CGRect(x: 0, y: 0, width: width, height: height)
    context.interpolationQuality = .high
    context.setFillColor(CGColor(gray: 0, alpha: 1))
    context.fill(bounds)
    context.draw(image, in: coverRect(image: image, width: width, height: height))
    return true
  }

  /// Uses the screenshot's own size when the caller passes 0. Caps the long edge at 1920.
  private static func fittedVideoSize(image: CGImage, requestedWidth: Int, requestedHeight: Int) -> (Int, Int) {
    if requestedWidth >= 16 && requestedHeight >= 16 {
      return (evenDimension(requestedWidth), evenDimension(requestedHeight))
    }
    let longest = max(image.width, image.height)
    let scale = longest > 0 ? min(1, 1920 / Double(longest)) : 1
    let fittedWidth = Int((Double(image.width) * scale).rounded())
    let fittedHeight = Int((Double(image.height) * scale).rounded())
    return (max(2, evenDimension(fittedWidth)), max(2, evenDimension(fittedHeight)))
  }

  private static func coverRect(image: CGImage, width: Int, height: Int) -> CGRect {
    fittedRect(image: image, width: width, height: height, fill: true)
  }

  private static func fittedRect(image: CGImage, width: Int, height: Int, fill: Bool) -> CGRect {
    let imageW = CGFloat(image.width)
    let imageH = CGFloat(image.height)
    guard imageW > 0, imageH > 0 else {
      return CGRect(x: 0, y: 0, width: width, height: height)
    }
    let viewW = CGFloat(width)
    let viewH = CGFloat(height)
    let scale = fill ? max(viewW / imageW, viewH / imageH) : min(viewW / imageW, viewH / imageH)
    let fittedW = imageW * scale
    let fittedH = imageH * scale
    return CGRect(x: (viewW - fittedW) / 2, y: (viewH - fittedH) / 2, width: fittedW, height: fittedH)
  }
}
