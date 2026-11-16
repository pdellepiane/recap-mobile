import ExpoModulesCore
import UIKit

public class RecapStoryVideoModule: Module {
  private var recorder: RecapStoryViewRecorder?

  public func definition() -> ModuleDefinition {
    Name("RecapStoryVideo")

    AsyncFunction("startRecording") { (viewTag: Int, outputPath: String, maxWidth: Int, fps: Int) in
      guard let view = self.appContext?.findView(withTag: viewTag, ofType: UIView.self) else {
        throw RecapStoryVideoException("Recap view not found")
      }
      self.recorder?.cancel()
      self.recorder = nil
      let next = try RecapStoryViewRecorder(view: view, outputPath: outputPath, maxWidth: maxWidth, fps: fps)
      try next.start()
      self.recorder = next
    }.runOnQueue(.main)

    AsyncFunction("stopRecording") { (promise: Promise) in
      guard let current = self.recorder else {
        promise.reject(RecapStoryVideoException("No recording in progress"))
        return
      }
      self.recorder = nil
      current.stop { result in
        switch result {
        case .success(let path):
          promise.resolve(path)
        case .failure(let error):
          promise.reject(error)
        }
      }
    }.runOnQueue(.main)

    AsyncFunction("cancelRecording") {
      self.recorder?.cancel()
      self.recorder = nil
    }.runOnQueue(.main)

    // endMs <= 0: whole file. Resolves with the input URI when it is already small enough.
    AsyncFunction("compressVideo") { (inputPath: String, outputPath: String, startMs: Double, endMs: Double, promise: Promise) in
      RecapVideoCompressor.compress(
        inputPath: inputPath,
        outputPath: outputPath,
        startMs: startMs,
        endMs: endMs
      ) { result in
        switch result {
        case .success(let path):
          promise.resolve(path)
        case .failure(let error):
          promise.reject(error)
        }
      }
    }

    OnDestroy {
      DispatchQueue.main.async { [recorder = self.recorder] in
        recorder?.cancel()
      }
    }
  }
}
