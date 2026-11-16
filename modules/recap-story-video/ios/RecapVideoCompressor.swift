import AVFoundation
import Foundation

/**
 * Re-encodes a local video for the album upload: H.264 with the short side at most 720 px,
 * ~1.2 Mbps video and 96 kbps AAC, optionally cut to `[startMs, endMs]` (frame-accurate).
 * A 60 s clip ends up around 9 MB. A source already at or under this size is not inflated.
 *
 * `endMs <= 0` means "whole file". A source that is already small (≤ 720p and a low bitrate)
 * with no cut is returned unchanged, so it is not re-encoded for nothing.
 */
enum RecapVideoCompressor {
  private static let maxShortSide: CGFloat = 720
  private static let videoBitrate: Float = 1_200_000
  private static let audioBitrate = 96_000
  /** Sources at or under this (and ≤ 720p) are uploaded as they are when there is no cut. */
  private static let passthroughBitrate: Float = 1_600_000

  static func compress(
    inputPath: String,
    outputPath: String,
    startMs: Double,
    endMs: Double,
    completion: @escaping (Result<String, Error>) -> Void
  ) {
    Task.detached(priority: .userInitiated) {
      do {
        let uri = try await run(
          inputURL: fileURL(inputPath),
          outputURL: fileURL(outputPath),
          startMs: startMs,
          endMs: endMs
        )
        completion(.success(uri))
      } catch {
        completion(.failure(error))
      }
    }
  }

  private static func run(
    inputURL: URL,
    outputURL: URL,
    startMs: Double,
    endMs: Double
  ) async throws -> String {
    let isCut = endMs > 0
    if isCut, endMs <= startMs || startMs < 0 {
      throw RecapStoryVideoException("Invalid trim range")
    }

    let asset = AVURLAsset(url: inputURL)
    let assetDurationMs = try await asset.load(.duration).seconds * 1000
    guard let videoTrack = try await asset.loadTracks(withMediaType: .video).first else {
      throw RecapStoryVideoException("The file has no video track")
    }
    let audioTrack = try await asset.loadTracks(withMediaType: .audio).first
    let (naturalSize, transform, sourceBitrate, frameRate) = try await videoTrack.load(
      .naturalSize,
      .preferredTransform,
      .estimatedDataRate,
      .nominalFrameRate
    )

    let width = abs(naturalSize.width)
    let height = abs(naturalSize.height)
    let shortSide = min(width, height)
    guard shortSide > 0 else {
      throw RecapStoryVideoException("Could not read the video size")
    }
    // A range that covers the file (timeline handles sit a few hundred ms inside) is not a cut.
    let coversWholeFile =
      isCut && startMs <= 400 && assetDurationMs > 0 && endMs >= assetDurationMs - 400
    if !isCut || coversWholeFile,
      shortSide <= maxShortSide,
      sourceBitrate > 0,
      sourceBitrate <= passthroughBitrate
    {
      return inputURL.absoluteString
    }

    // Encoded (pre-rotation) size; the writer keeps the track's rotation via `transform`.
    let scale = min(1, maxShortSide / shortSide)
    let outputWidth = even(width * scale)
    let outputHeight = even(height * scale)
    let bitrate = sourceBitrate > 0 ? min(videoBitrate, sourceBitrate) : videoBitrate

    try? FileManager.default.removeItem(at: outputURL)
    try? FileManager.default.createDirectory(
      at: outputURL.deletingLastPathComponent(),
      withIntermediateDirectories: true
    )

    let reader = try AVAssetReader(asset: asset)
    let writer = try AVAssetWriter(outputURL: outputURL, fileType: .mp4)
    writer.shouldOptimizeForNetworkUse = true

    var sessionStart = CMTime.zero
    if isCut && !coversWholeFile {
      let clampedEnd = assetDurationMs > 0 ? min(endMs, assetDurationMs) : endMs
      let range = CMTimeRange(
        start: CMTime(value: CMTimeValue(startMs.rounded()), timescale: 1000),
        end: CMTime(value: CMTimeValue(clampedEnd.rounded()), timescale: 1000)
      )
      reader.timeRange = range
      sessionStart = range.start
    }

    // Video: decoded frames → H.264 (the encoder scales to the output size).
    // BGRA decodes HEVC and camera-roll exports that bi-planar YUV rejects.
    let videoOutput = AVAssetReaderTrackOutput(
      track: videoTrack,
      outputSettings: [
        kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA,
      ]
    )
    videoOutput.alwaysCopiesSampleData = false
    var compression: [String: Any] = [
      AVVideoAverageBitRateKey: Int(bitrate),
      AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel,
      AVVideoMaxKeyFrameIntervalDurationKey: 2,
    ]
    if frameRate > 0 {
      compression[AVVideoExpectedSourceFrameRateKey] = Int(frameRate.rounded())
    }
    let videoInput = AVAssetWriterInput(
      mediaType: .video,
      outputSettings: [
        AVVideoCodecKey: AVVideoCodecType.h264,
        AVVideoWidthKey: outputWidth,
        AVVideoHeightKey: outputHeight,
        AVVideoScalingModeKey: AVVideoScalingModeResizeAspectFill,
        AVVideoCompressionPropertiesKey: compression,
      ]
    )
    videoInput.transform = transform
    videoInput.expectsMediaDataInRealTime = false
    guard reader.canAdd(videoOutput), writer.canAdd(videoInput) else {
      throw RecapStoryVideoException("Could not set up video compression")
    }
    reader.add(videoOutput)
    writer.add(videoInput)

    // Audio: decoded PCM → AAC, same channel count (mono/stereo) and sample rate.
    var audioPair: (AVAssetReaderOutput, AVAssetWriterInput)?
    if let audioTrack {
      let format = try await audioTrack.load(.formatDescriptions).first
      let description = format.flatMap { CMAudioFormatDescriptionGetStreamBasicDescription($0)?.pointee }
      let channels = max(1, min(2, Int(description?.mChannelsPerFrame ?? 2)))
      let sampleRate = min(48_000, max(22_050, description?.mSampleRate ?? 44_100))
      let audioOutput = AVAssetReaderTrackOutput(
        track: audioTrack,
        outputSettings: [
          AVFormatIDKey: kAudioFormatLinearPCM,
          AVNumberOfChannelsKey: channels,
          AVSampleRateKey: sampleRate,
        ]
      )
      audioOutput.alwaysCopiesSampleData = false
      let audioInput = AVAssetWriterInput(
        mediaType: .audio,
        outputSettings: [
          AVFormatIDKey: kAudioFormatMPEG4AAC,
          AVNumberOfChannelsKey: channels,
          AVSampleRateKey: sampleRate,
          AVEncoderBitRateKey: channels == 1 ? audioBitrate / 2 : audioBitrate,
        ]
      )
      audioInput.expectsMediaDataInRealTime = false
      if reader.canAdd(audioOutput), writer.canAdd(audioInput) {
        reader.add(audioOutput)
        writer.add(audioInput)
        audioPair = (audioOutput, audioInput)
      }
    }

    guard reader.startReading() else {
      throw reader.error ?? RecapStoryVideoException("Could not read the video") as Error
    }
    guard writer.startWriting() else {
      reader.cancelReading()
      throw writer.error ?? RecapStoryVideoException("Could not write the video") as Error
    }
    writer.startSession(atSourceTime: sessionStart)

    do {
      try await withCheckedThrowingContinuation { (continuation: CheckedContinuation<Void, Error>) in
        let group = DispatchGroup()
        pump(videoOutput, into: videoInput, reader: reader, group: group, label: "recap.compress.video")
        if let (audioOutput, audioInput) = audioPair {
          pump(audioOutput, into: audioInput, reader: reader, group: group, label: "recap.compress.audio")
        }
        group.notify(queue: .global(qos: .userInitiated)) {
          if reader.status == .failed || writer.status == .failed {
            reader.cancelReading()
            writer.cancelWriting()
            let error: Error = writer.error ?? reader.error
              ?? RecapStoryVideoException("Could not compress video")
            continuation.resume(throwing: error)
            return
          }
          writer.finishWriting {
            if writer.status == .completed {
              continuation.resume()
            } else {
              let error: Error = writer.error ?? RecapStoryVideoException("Could not compress video")
              continuation.resume(throwing: error)
            }
          }
        }
      }
    } catch {
      try? FileManager.default.removeItem(at: outputURL)
      throw error
    }
    return outputURL.absoluteString
  }

  /** Copies samples from `output` to `input` as fast as the encoder accepts them. */
  private static func pump(
    _ output: AVAssetReaderOutput,
    into input: AVAssetWriterInput,
    reader: AVAssetReader,
    group: DispatchGroup,
    label: String
  ) {
    group.enter()
    // Only touched on `queue` (serial), so a plain flag is enough.
    let state = PumpState()
    let queue = DispatchQueue(label: label)
    input.requestMediaDataWhenReady(on: queue) {
      guard !state.finished else {
        return
      }
      while input.isReadyForMoreMediaData {
        guard reader.status == .reading, let buffer = output.copyNextSampleBuffer() else {
          state.finished = true
          input.markAsFinished()
          group.leave()
          return
        }
        if !input.append(buffer) {
          reader.cancelReading()
          state.finished = true
          input.markAsFinished()
          group.leave()
          return
        }
      }
    }
  }

  private final class PumpState {
    var finished = false
  }

  private static func even(_ value: CGFloat) -> Int {
    let rounded = max(16, Int(value.rounded()))
    return rounded - rounded % 2
  }

  private static func fileURL(_ path: String) -> URL {
    let trimmed = path.trimmingCharacters(in: .whitespacesAndNewlines)
    if trimmed.hasPrefix("file://"), let url = URL(string: trimmed) {
      return url
    }
    return URL(fileURLWithPath: trimmed)
  }
}
