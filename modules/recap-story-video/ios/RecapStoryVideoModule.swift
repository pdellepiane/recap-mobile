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

    OnDestroy {
      DispatchQueue.main.async { [recorder = self.recorder] in
        recorder?.cancel()
      }
    }
  }
}
