package expo.modules.recapstoryvideo

import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Matrix
import android.graphics.Paint
import android.graphics.RectF
import android.media.MediaCodec
import android.media.MediaCodecInfo
import android.media.MediaFormat
import android.media.MediaMuxer
import android.os.SystemClock
import androidx.exifinterface.media.ExifInterface
import expo.modules.kotlin.exception.CodedException
import java.io.File
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt

class RecapStoryVideoException(message: String) : CodedException(message)

object RecapStoryVideoEncoder {
  private const val TIMEOUT_US = 10_000_000L
  private const val MIME = MediaFormat.MIMETYPE_VIDEO_AVC

  fun create(
    imagePaths: List<String>,
    outputPath: String,
    width: Int,
    height: Int,
    frameDurationMs: Int,
  ): String {
    try {
      encode(imagePaths, outputPath, width, height, frameDurationMs)
      return outputPath
    } catch (error: CodedException) {
      throw error
    } catch (error: Exception) {
      throw RecapStoryVideoException(error.message ?: "Could not create video")
    }
  }

  private fun encode(
    imagePaths: List<String>,
    outputPath: String,
    width: Int,
    height: Int,
    frameDurationMs: Int,
  ) {
    val durationUs = min(20_000, max(500, frameDurationMs)) * 1000L
    val paths = imagePaths.map(::filesystemPath).filter { it.isNotEmpty() }
    if (paths.isEmpty()) {
      throw RecapStoryVideoException("No photo frames to encode")
    }
    val (videoWidth, videoHeight) = resolveVideoSize(paths.first(), width, height)
    if (videoWidth < 16 || videoHeight < 16) {
      throw RecapStoryVideoException("No photo frames to encode")
    }

    val outputFile = File(filesystemPath(outputPath))
    if (outputFile.exists()) {
      outputFile.delete()
    }
    outputFile.parentFile?.mkdirs()

    val format = MediaFormat.createVideoFormat(MIME, videoWidth, videoHeight).apply {
      setInteger(
        MediaFormat.KEY_COLOR_FORMAT,
        MediaCodecInfo.CodecCapabilities.COLOR_FormatYUV420Flexible,
      )
      setInteger(MediaFormat.KEY_BIT_RATE, 5_000_000)
      setInteger(MediaFormat.KEY_FRAME_RATE, 1)
      setInteger(MediaFormat.KEY_I_FRAME_INTERVAL, 1)
    }
    val encoder = MediaCodec.createEncoderByType(MIME)
    val muxer = MediaMuxer(outputFile.absolutePath, MediaMuxer.OutputFormat.MUXER_OUTPUT_MPEG_4)
    val muxState = DrainState()
    var completed = false
    try {
      encoder.configure(format, null, null, MediaCodec.CONFIGURE_FLAG_ENCODE)
      encoder.start()
      val bufferInfo = MediaCodec.BufferInfo()
      var written = 0

      for (path in paths) {
        val bitmap = renderFrame(path, videoWidth, videoHeight)
        try {
          queueBitmap(encoder, bitmap, written * durationUs, videoWidth, videoHeight)
        } finally {
          bitmap.recycle()
        }
        drain(encoder, muxer, bufferInfo, muxState, endOfStream = false)
        written += 1
      }

      if (written == 0) {
        throw RecapStoryVideoException("No photo frames to encode")
      }

      val eosIndex = encoder.dequeueInputBuffer(TIMEOUT_US)
      if (eosIndex < 0) {
        throw RecapStoryVideoException("Video encoder stalled")
      }
      encoder.queueInputBuffer(
        eosIndex,
        0,
        0,
        written * durationUs,
        MediaCodec.BUFFER_FLAG_END_OF_STREAM,
      )
      drain(encoder, muxer, bufferInfo, muxState, endOfStream = true)
      completed = true
    } finally {
      try {
        encoder.stop()
      } catch (_: Exception) {
      }
      encoder.release()
      var muxerError: Exception? = null
      try {
        if (muxState.muxerStarted) {
          muxer.stop()
        }
      } catch (error: Exception) {
        muxerError = error
      }
      muxer.release()
      val finishError = muxerError
      if (finishError != null) {
        completed = false
      }
      if (!completed && outputFile.exists()) {
        outputFile.delete()
      }
      if (finishError != null) {
        throw finishError
      }
    }
  }

  private class DrainState {
    var trackIndex: Int = -1
    var muxerStarted: Boolean = false
  }

  private fun drain(
    encoder: MediaCodec,
    muxer: MediaMuxer,
    bufferInfo: MediaCodec.BufferInfo,
    state: DrainState,
    endOfStream: Boolean,
  ) {
    val deadline = SystemClock.elapsedRealtime() + 15_000
    while (true) {
      if (endOfStream && SystemClock.elapsedRealtime() > deadline) {
        throw RecapStoryVideoException("Timed out while encoding video")
      }
      val outIndex = encoder.dequeueOutputBuffer(bufferInfo, if (endOfStream) 100_000 else 0)
      when {
        outIndex == MediaCodec.INFO_TRY_AGAIN_LATER -> {
          if (!endOfStream) {
            return
          }
        }
        outIndex == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED -> {
          if (state.muxerStarted) {
            throw RecapStoryVideoException("Video format changed twice")
          }
          state.trackIndex = muxer.addTrack(encoder.outputFormat)
          muxer.start()
          state.muxerStarted = true
        }
        outIndex >= 0 -> {
          val encoded = encoder.getOutputBuffer(outIndex)
          if (encoded != null && bufferInfo.size > 0 && state.muxerStarted &&
            bufferInfo.flags and MediaCodec.BUFFER_FLAG_CODEC_CONFIG == 0
          ) {
            encoded.position(bufferInfo.offset)
            encoded.limit(bufferInfo.offset + bufferInfo.size)
            muxer.writeSampleData(state.trackIndex, encoded, bufferInfo)
          }
          val isEos = bufferInfo.flags and MediaCodec.BUFFER_FLAG_END_OF_STREAM != 0
          encoder.releaseOutputBuffer(outIndex, false)
          if (isEos) {
            return
          }
        }
        else -> {
          if (!endOfStream) {
            return
          }
        }
      }
    }
  }

  private fun queueBitmap(
    encoder: MediaCodec,
    bitmap: Bitmap,
    presentationTimeUs: Long,
    width: Int,
    height: Int,
  ) {
    val inIndex = encoder.dequeueInputBuffer(TIMEOUT_US)
    if (inIndex < 0) {
      throw RecapStoryVideoException("Video encoder stalled")
    }
    val image = encoder.getInputImage(inIndex)
      ?: throw RecapStoryVideoException("Video encoder rejected the frame")
    writeYuv420(bitmap, image, width, height)
    encoder.queueInputBuffer(inIndex, 0, width * height * 3 / 2, presentationTimeUs, 0)
  }

  private fun writeYuv420(bitmap: Bitmap, image: android.media.Image, width: Int, height: Int) {
    val pixels = IntArray(width * height)
    bitmap.getPixels(pixels, 0, width, 0, 0, width, height)
    val chromaWidth = width / 2
    val chromaHeight = height / 2
    val y = ByteArray(width * height)
    val u = ByteArray(chromaWidth * chromaHeight) { 128.toByte() }
    val v = ByteArray(chromaWidth * chromaHeight) { 128.toByte() }

    for (row in 0 until height) {
      for (col in 0 until width) {
        val color = pixels[row * width + col]
        val r = (color shr 16) and 0xff
        val g = (color shr 8) and 0xff
        val b = color and 0xff
        y[row * width + col] = (((66 * r + 129 * g + 25 * b + 128) shr 8) + 16).coerceIn(0, 255).toByte()
        if (row and 1 == 0 && col and 1 == 0) {
          val chromaIndex = (row / 2) * chromaWidth + (col / 2)
          u[chromaIndex] = (((-38 * r - 74 * g + 112 * b + 128) shr 8) + 128).coerceIn(0, 255).toByte()
          v[chromaIndex] = (((112 * r - 94 * g - 18 * b + 128) shr 8) + 128).coerceIn(0, 255).toByte()
        }
      }
    }

    val planes = image.planes
    writePlane(planes[0], y, height, width)
    writePlane(planes[1], u, chromaHeight, chromaWidth)
    writePlane(planes[2], v, chromaHeight, chromaWidth)
  }

  private fun writePlane(plane: android.media.Image.Plane, samples: ByteArray, rows: Int, cols: Int) {
    val buffer = plane.buffer
    val rowStride = plane.rowStride
    val pixelStride = plane.pixelStride
    if (pixelStride == 1) {
      for (row in 0 until rows) {
        buffer.position(row * rowStride)
        buffer.put(samples, row * cols, cols)
      }
      return
    }
    for (row in 0 until rows) {
      for (col in 0 until cols) {
        buffer.put(row * rowStride + col * pixelStride, samples[row * cols + col])
      }
    }
  }

  private fun resolveVideoSize(path: String, requestedWidth: Int, requestedHeight: Int): Pair<Int, Int> {
    if (requestedWidth >= 16 && requestedHeight >= 16) {
      return evenDimension(requestedWidth) to evenDimension(requestedHeight)
    }
    val filePath = filesystemPath(path)
    val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
    BitmapFactory.decodeFile(filePath, bounds)
    var imageWidth = bounds.outWidth
    var imageHeight = bounds.outHeight
    val orientation = ExifInterface(filePath).getAttributeInt(
      ExifInterface.TAG_ORIENTATION,
      ExifInterface.ORIENTATION_NORMAL,
    )
    if (
      orientation == ExifInterface.ORIENTATION_ROTATE_90 ||
      orientation == ExifInterface.ORIENTATION_ROTATE_270 ||
      orientation == ExifInterface.ORIENTATION_TRANSPOSE ||
      orientation == ExifInterface.ORIENTATION_TRANSVERSE
    ) {
      val swap = imageWidth
      imageWidth = imageHeight
      imageHeight = swap
    }
    if (imageWidth <= 0 || imageHeight <= 0) {
      throw RecapStoryVideoException("Could not read a photo frame")
    }
    val scale = min(1f, 1920f / max(imageWidth, imageHeight))
    return evenDimension((imageWidth * scale).roundToInt()) to evenDimension((imageHeight * scale).roundToInt())
  }

  private fun renderFrame(path: String, width: Int, height: Int): Bitmap {
    val decoded = decodeOriented(path, width, height)
    val frame = Bitmap.createBitmap(width, height, Bitmap.Config.ARGB_8888)
    val canvas = Canvas(frame)
    val paint = Paint(Paint.FILTER_BITMAP_FLAG or Paint.ANTI_ALIAS_FLAG)
    canvas.drawColor(Color.BLACK)
    canvas.drawBitmap(decoded, null, coverRect(decoded, width, height), paint)
    if (decoded != frame) {
      decoded.recycle()
    }
    return frame
  }

  private fun decodeOriented(path: String, reqWidth: Int, reqHeight: Int): Bitmap {
    val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
    BitmapFactory.decodeFile(path, bounds)
    val options = BitmapFactory.Options().apply {
      inSampleSize = sampleSize(bounds.outWidth, bounds.outHeight, reqWidth, reqHeight)
      inPreferredConfig = Bitmap.Config.ARGB_8888
    }
    val decoded = BitmapFactory.decodeFile(path, options)
      ?: throw RecapStoryVideoException("Could not read a photo frame")
    return applyExif(path, decoded)
  }

  private fun sampleSize(width: Int, height: Int, reqWidth: Int, reqHeight: Int): Int {
    var sample = 1
    if (width <= 0 || height <= 0) {
      return sample
    }
    while (width / (sample * 2) >= reqWidth && height / (sample * 2) >= reqHeight) {
      sample *= 2
    }
    return sample
  }

  private fun applyExif(path: String, bitmap: Bitmap): Bitmap {
    val orientation = ExifInterface(path).getAttributeInt(
      ExifInterface.TAG_ORIENTATION,
      ExifInterface.ORIENTATION_NORMAL,
    )
    val matrix = Matrix()
    when (orientation) {
      ExifInterface.ORIENTATION_ROTATE_90 -> matrix.postRotate(90f)
      ExifInterface.ORIENTATION_ROTATE_180 -> matrix.postRotate(180f)
      ExifInterface.ORIENTATION_ROTATE_270 -> matrix.postRotate(270f)
      ExifInterface.ORIENTATION_FLIP_HORIZONTAL -> matrix.preScale(-1f, 1f)
      ExifInterface.ORIENTATION_FLIP_VERTICAL -> matrix.preScale(1f, -1f)
      ExifInterface.ORIENTATION_TRANSPOSE -> {
        matrix.postRotate(90f)
        matrix.preScale(-1f, 1f)
      }
      ExifInterface.ORIENTATION_TRANSVERSE -> {
        matrix.postRotate(270f)
        matrix.preScale(-1f, 1f)
      }
      else -> return bitmap
    }
    val rotated = Bitmap.createBitmap(bitmap, 0, 0, bitmap.width, bitmap.height, matrix, true)
    if (rotated != bitmap) {
      bitmap.recycle()
    }
    return rotated
  }

  private fun coverRect(image: Bitmap, width: Int, height: Int): RectF {
    return fittedRect(image.width, image.height, width, height, fill = true)
  }

  private fun fittedRect(imageW: Int, imageH: Int, viewW: Int, viewH: Int, fill: Boolean): RectF {
    if (imageW <= 0 || imageH <= 0) {
      return RectF(0f, 0f, viewW.toFloat(), viewH.toFloat())
    }
    val scale = if (fill) {
      max(viewW.toFloat() / imageW, viewH.toFloat() / imageH)
    } else {
      min(viewW.toFloat() / imageW, viewH.toFloat() / imageH)
    }
    val fittedW = imageW * scale
    val fittedH = imageH * scale
    val left = (viewW - fittedW) / 2f
    val top = (viewH - fittedH) / 2f
    return RectF(left, top, left + fittedW, top + fittedH)
  }

  private fun evenDimension(value: Int): Int {
    val clamped = min(1920, max(0, value))
    return clamped - clamped % 2
  }

  private fun filesystemPath(path: String): String {
    val trimmed = path.trim()
    if (!trimmed.startsWith("file://")) {
      return trimmed
    }
    return android.net.Uri.parse(trimmed).path ?: trimmed.removePrefix("file://")
  }
}
