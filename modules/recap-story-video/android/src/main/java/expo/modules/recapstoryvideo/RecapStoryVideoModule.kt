package expo.modules.recapstoryvideo

import android.view.View
import expo.modules.kotlin.Promise
import expo.modules.kotlin.exception.CodedException
import expo.modules.kotlin.functions.Queues
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.util.concurrent.Executors

class RecapStoryVideoModule : Module() {
  private val encoderQueue = Executors.newSingleThreadExecutor()
  private var recorder: RecapStoryViewRecorder? = null

  override fun definition() = ModuleDefinition {
    Name("RecapStoryVideo")

    AsyncFunction("startRecording") { viewTag: Int, outputPath: String, maxWidth: Int, fps: Int ->
      val view = appContext.findView<View>(viewTag)
        ?: throw RecapStoryVideoException("Recap view not found")
      recorder?.cancel()
      recorder = null
      val next = RecapStoryViewRecorder(view, outputPath, maxWidth, fps)
      next.start()
      recorder = next
    }.runOnQueue(Queues.MAIN)

    AsyncFunction("stopRecording") { promise: Promise ->
      val current = recorder
      if (current == null) {
        promise.reject(RecapStoryVideoException("No recording in progress"))
        return@AsyncFunction
      }
      recorder = null
      current.requestStop()
      encoderQueue.execute {
        try {
          promise.resolve(current.finish())
        } catch (error: CodedException) {
          promise.reject(error)
        } catch (error: Exception) {
          promise.reject(RecapStoryVideoException(error.message ?: "Could not create video"))
        }
      }
    }.runOnQueue(Queues.MAIN)

    AsyncFunction("cancelRecording") {
      recorder?.cancel()
      recorder = null
    }.runOnQueue(Queues.MAIN)
  }
}
