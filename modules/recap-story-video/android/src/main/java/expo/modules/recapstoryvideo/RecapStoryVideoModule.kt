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
  private var compressor: RecapVideoCompressor? = null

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

    // Transformer needs a Looper thread; its listener calls back on main.
    // endMs <= 0: whole file. Resolves with the input URI when it is already small enough.
    AsyncFunction("compressVideo") { inputPath: String, outputPath: String, startMs: Double, endMs: Double, promise: Promise ->
      val context = appContext.reactContext
      if (context == null) {
        promise.reject(RecapStoryVideoException("No React context"))
        return@AsyncFunction
      }
      compressor?.cancel()
      val next = RecapVideoCompressor(context.applicationContext)
      compressor = next
      next.compress(inputPath, outputPath, startMs.toLong(), endMs.toLong()) { result ->
        if (compressor === next) {
          compressor = null
        }
        result.fold(
          onSuccess = { uri -> promise.resolve(uri) },
          onFailure = { error ->
            promise.reject(
              error as? CodedException ?: RecapStoryVideoException(error.message ?: "Could not compress video"),
            )
          },
        )
      }
    }.runOnQueue(Queues.MAIN)

    OnDestroy {
      compressor?.cancel()
      compressor = null
    }
  }
}
