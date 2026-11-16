package expo.modules.recapstoryvideo

import android.graphics.Color
import android.graphics.drawable.ColorDrawable
import android.media.MediaCodec
import android.media.MediaCodecInfo
import android.media.MediaFormat
import android.media.MediaMuxer
import android.view.Choreographer
import android.view.Surface
import android.view.View
import expo.modules.kotlin.exception.CodedException
import java.io.File
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt

class RecapStoryVideoException(message: String) : CodedException(message)

/**
 * Records a live view into an H.264 mp4 by drawing it onto the encoder surface every display frame.
 * [start], [requestStop] and [cancel] run on the main thread; [finish] blocks on a worker thread.
 */
class RecapStoryViewRecorder(
  private val view: View,
  outputPath: String,
  maxWidth: Int,
  fps: Int,
) {
  private val fps = fps.coerceIn(12, 60)
  private val outputFile = File(filesystemPath(outputPath))
  private val width: Int
  private val height: Int
  private val scale: Float
  private val codec: MediaCodec
  private val surface: Surface
  private val muxer: MediaMuxer
  private val frameIntervalNs = 1_000_000_000L / this.fps
  private val backgroundColor: Int
  private var lastFrameNs = -1L
  private var trackIndex = -1
  private var muxerStarted = false
  private var firstPtsUs = -1L
  private var lastPtsUs = -1L
  private var samplesWritten = 0
  private var drainError: Exception? = null

  @Volatile
  private var recording = false

  private val drainThread = Thread({ drainLoop() }, "RecapStoryVideoDrain")

  private val frameCallback = object : Choreographer.FrameCallback {
    override fun doFrame(frameTimeNanos: Long) {
      if (!recording) {
        return
      }
      if (lastFrameNs < 0 || frameTimeNanos - lastFrameNs >= frameIntervalNs * 9 / 10) {
        lastFrameNs = frameTimeNanos
        drawFrame()
      }
      Choreographer.getInstance().postFrameCallback(this)
    }
  }

  init {
    if (view.width < 16 || view.height < 16) {
      throw RecapStoryVideoException("The recap view is not laid out")
    }
    width = evenDimension(min(max(16, maxWidth), view.width))
    scale = width.toFloat() / view.width
    height = evenDimension((view.height * scale).roundToInt())
    backgroundColor = (view.background as? ColorDrawable)?.color ?: Color.BLACK

    if (outputFile.exists()) {
      outputFile.delete()
    }
    outputFile.parentFile?.mkdirs()

    val format = MediaFormat.createVideoFormat(MIME, width, height).apply {
      setInteger(MediaFormat.KEY_COLOR_FORMAT, MediaCodecInfo.CodecCapabilities.COLOR_FormatSurface)
      setInteger(MediaFormat.KEY_BIT_RATE, 12_000_000)
      setInteger(MediaFormat.KEY_FRAME_RATE, this@RecapStoryViewRecorder.fps)
      setInteger(MediaFormat.KEY_I_FRAME_INTERVAL, 1)
    }
    codec = MediaCodec.createEncoderByType(MIME)
    try {
      codec.configure(format, null, null, MediaCodec.CONFIGURE_FLAG_ENCODE)
      surface = codec.createInputSurface()
      codec.start()
      muxer = MediaMuxer(outputFile.absolutePath, MediaMuxer.OutputFormat.MUXER_OUTPUT_MPEG_4)
    } catch (error: Exception) {
      codec.release()
      throw RecapStoryVideoException(error.message ?: "Could not start the video encoder")
    }
  }

  fun start() {
    recording = true
    drainThread.start()
    drawFrame()
    Choreographer.getInstance().postFrameCallback(frameCallback)
  }

  fun requestStop() {
    if (!recording) {
      return
    }
    recording = false
    Choreographer.getInstance().removeFrameCallback(frameCallback)
    try {
      codec.signalEndOfInputStream()
    } catch (_: Exception) {
    }
  }

  fun finish(): String {
    drainThread.join(DRAIN_TIMEOUT_MS)
    val timedOut = drainThread.isAlive
    release()
    val error = drainError
    if (timedOut || error != null || samplesWritten == 0) {
      outputFile.delete()
      throw RecapStoryVideoException(
        when {
          timedOut -> "Timed out while encoding video"
          error != null -> error.message ?: "Could not create video"
          else -> "No frames were recorded"
        },
      )
    }
    return android.net.Uri.fromFile(outputFile).toString()
  }

  fun cancel() {
    requestStop()
    Thread {
      drainThread.join(DRAIN_TIMEOUT_MS)
      release()
      outputFile.delete()
    }.start()
  }

  private fun drawFrame() {
    val canvas = try {
      surface.lockHardwareCanvas()
    } catch (_: Exception) {
      return
    }
    try {
      canvas.drawColor(backgroundColor)
      canvas.scale(scale, scale)
      view.draw(canvas)
    } finally {
      surface.unlockCanvasAndPost(canvas)
    }
  }

  private fun drainLoop() {
    val info = MediaCodec.BufferInfo()
    try {
      while (true) {
        val index = codec.dequeueOutputBuffer(info, 20_000)
        when {
          index == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED -> {
            if (!muxerStarted) {
              trackIndex = muxer.addTrack(codec.outputFormat)
              muxer.start()
              muxerStarted = true
            }
          }
          index >= 0 -> {
            val encoded = codec.getOutputBuffer(index)
            val isConfig = info.flags and MediaCodec.BUFFER_FLAG_CODEC_CONFIG != 0
            if (encoded != null && info.size > 0 && muxerStarted && !isConfig) {
              if (firstPtsUs < 0) {
                firstPtsUs = info.presentationTimeUs
              }
              var ptsUs = info.presentationTimeUs - firstPtsUs
              if (ptsUs <= lastPtsUs) {
                ptsUs = lastPtsUs + 1
              }
              lastPtsUs = ptsUs
              info.presentationTimeUs = ptsUs
              encoded.position(info.offset)
              encoded.limit(info.offset + info.size)
              muxer.writeSampleData(trackIndex, encoded, info)
              samplesWritten += 1
            }
            val isEos = info.flags and MediaCodec.BUFFER_FLAG_END_OF_STREAM != 0
            codec.releaseOutputBuffer(index, false)
            if (isEos) {
              return
            }
          }
        }
      }
    } catch (error: Exception) {
      drainError = error
    }
  }

  private fun release() {
    try {
      codec.stop()
    } catch (_: Exception) {
    }
    codec.release()
    surface.release()
    try {
      if (muxerStarted) {
        muxer.stop()
      }
    } catch (error: Exception) {
      if (drainError == null) {
        drainError = error
      }
    }
    muxer.release()
  }

  internal companion object {
    const val MIME = MediaFormat.MIMETYPE_VIDEO_AVC
    const val DRAIN_TIMEOUT_MS = 10_000L

    fun evenDimension(value: Int): Int {
      val clamped = min(1920, max(16, value))
      return clamped - clamped % 2
    }

    fun filesystemPath(path: String): String {
      val trimmed = path.trim()
      if (!trimmed.startsWith("file://")) {
        return trimmed
      }
      return android.net.Uri.parse(trimmed).path ?: trimmed.removePrefix("file://")
    }
  }
}
