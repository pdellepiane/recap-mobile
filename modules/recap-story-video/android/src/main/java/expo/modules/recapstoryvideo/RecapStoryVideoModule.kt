package expo.modules.recapstoryvideo

import expo.modules.kotlin.Promise
import expo.modules.kotlin.exception.CodedException
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.util.concurrent.Executors

class RecapStoryVideoModule : Module() {
  private val encoderQueue = Executors.newSingleThreadExecutor()

  override fun definition() = ModuleDefinition {
    Name("RecapStoryVideo")

    AsyncFunction("createSlideshow") {
        imagePaths: List<String>,
        outputPath: String,
        width: Int,
        height: Int,
        frameDurationMs: Int,
        promise: Promise,
      ->
      encoderQueue.execute {
        try {
          promise.resolve(
            RecapStoryVideoEncoder.create(imagePaths, outputPath, width, height, frameDurationMs),
          )
        } catch (error: CodedException) {
          promise.reject(error)
        } catch (error: Exception) {
          promise.reject(RecapStoryVideoException(error.message ?: "Could not create video"))
        }
      }
    }
  }
}
