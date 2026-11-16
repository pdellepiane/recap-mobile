package expo.modules.recapstoryvideo

import android.content.Context
import android.media.MediaMetadataRetriever
import android.net.Uri
import androidx.annotation.OptIn
import androidx.media3.common.MediaItem
import androidx.media3.common.MimeTypes
import androidx.media3.common.util.UnstableApi
import androidx.media3.effect.Presentation
import androidx.media3.transformer.Composition
import androidx.media3.transformer.DefaultEncoderFactory
import androidx.media3.transformer.EditedMediaItem
import androidx.media3.transformer.Effects
import androidx.media3.transformer.ExportException
import androidx.media3.transformer.ExportResult
import androidx.media3.transformer.Transformer
import androidx.media3.transformer.VideoEncoderSettings
import java.io.File
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt

/**
 * Re-encodes a local video for the album upload with Media3 Transformer: H.264 with the short
 * side at most 720 px and ~1.2 Mbps, AAC audio, optionally cut to `[startMs, endMs]`
 * (frame-accurate). A 60 s clip ends up around 9 MB. A source already at or under this size
 * is not inflated.
 *
 * `endMs <= 0` means "whole file". A source that is already small (≤ 720p and a low bitrate)
 * with no cut is returned unchanged, so it is not re-encoded for nothing.
 *
 * Must be started on a thread with a Looper (the module calls it on the main queue);
 * the callback runs on that thread.
 */
@OptIn(UnstableApi::class)
class RecapVideoCompressor(private val context: Context) {
  private var transformer: Transformer? = null

  fun compress(
    inputPath: String,
    outputPath: String,
    startMs: Long,
    endMs: Long,
    onDone: (Result<String>) -> Unit,
  ) {
    val isCut = endMs > 0
    if (isCut && (endMs <= startMs || startMs < 0)) {
      onDone(Result.failure(RecapStoryVideoException("Invalid trim range")))
      return
    }
    val inputUri = toUri(inputPath)
    val info = readInfo(inputUri)
    val shortSide = min(info.width, info.height)
    val coversWholeFile =
      isCut && startMs <= 400 && info.durationMs > 0 && endMs >= info.durationMs - 400
    if ((!isCut || coversWholeFile) &&
      shortSide in 1..MAX_SHORT_SIDE &&
      info.bitrate in 1..PASSTHROUGH_BITRATE
    ) {
      onDone(Result.success(inputUri.toString()))
      return
    }

    val outputFile = File(RecapStoryViewRecorder.filesystemPath(outputPath))
    outputFile.parentFile?.mkdirs()
    if (outputFile.exists()) {
      outputFile.delete()
    }

    val mediaItemBuilder = MediaItem.Builder().setUri(inputUri)
    if (isCut && !coversWholeFile) {
      val clampedEnd = if (info.durationMs > 0) min(endMs, info.durationMs) else endMs
      mediaItemBuilder.setClippingConfiguration(
        MediaItem.ClippingConfiguration.Builder()
          .setStartPositionMs(startMs)
          .setEndPositionMs(clampedEnd)
          .build(),
      )
    }

    val editedBuilder = EditedMediaItem.Builder(mediaItemBuilder.build())
    scaledDisplaySize(info)?.let { (width, height) ->
      editedBuilder.setEffects(
        Effects(
          emptyList(),
          listOf(Presentation.createForWidthAndHeight(width, height, Presentation.LAYOUT_SCALE_TO_FIT)),
        ),
      )
    }
    // Non-default encoder settings also force a full re-encode (no H.264 passthrough).
    val bitrate = if (info.bitrate > 0) min(info.bitrate, VIDEO_BITRATE.toLong()).toInt() else VIDEO_BITRATE

    val builder = Transformer.Builder(context)
      .setVideoMimeType(MimeTypes.VIDEO_H264)
      .setAudioMimeType(MimeTypes.AUDIO_AAC)
      .addListener(
        object : Transformer.Listener {
          override fun onCompleted(composition: Composition, exportResult: ExportResult) {
            transformer = null
            onDone(Result.success(Uri.fromFile(outputFile).toString()))
          }

          override fun onError(
            composition: Composition,
            exportResult: ExportResult,
            exportException: ExportException,
          ) {
            transformer = null
            outputFile.delete()
            onDone(
              Result.failure(
                RecapStoryVideoException(exportException.message ?: "Could not compress video"),
              ),
            )
          }
        },
      )
      .setEncoderFactory(
        DefaultEncoderFactory.Builder(context)
          .setRequestedVideoEncoderSettings(
            VideoEncoderSettings.Builder().setBitrate(bitrate).build(),
          )
          .build(),
      )

    val next = builder.build()
    transformer = next
    next.start(editedBuilder.build(), outputFile.absolutePath)
  }

  fun cancel() {
    transformer?.cancel()
    transformer = null
  }

  private data class VideoInfo(
    val width: Int,
    val height: Int,
    val rotation: Int,
    val bitrate: Long,
    val durationMs: Long,
  )

  private fun readInfo(uri: Uri): VideoInfo {
    val retriever = MediaMetadataRetriever()
    return try {
      retriever.setDataSource(context, uri)
      fun int(key: Int) = retriever.extractMetadata(key)?.toIntOrNull() ?: 0
      VideoInfo(
        width = int(MediaMetadataRetriever.METADATA_KEY_VIDEO_WIDTH),
        height = int(MediaMetadataRetriever.METADATA_KEY_VIDEO_HEIGHT),
        rotation = int(MediaMetadataRetriever.METADATA_KEY_VIDEO_ROTATION),
        bitrate = retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_BITRATE)?.toLongOrNull() ?: 0L,
        durationMs = retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_DURATION)?.toLongOrNull() ?: 0L,
      )
    } catch (_: Exception) {
      VideoInfo(0, 0, 0, 0L, 0L)
    } finally {
      try {
        retriever.release()
      } catch (_: Exception) {
        // ignore
      }
    }
  }

  /** Display-orientation size with the short side capped at 720 px; null when already small. */
  private fun scaledDisplaySize(info: VideoInfo): Pair<Int, Int>? {
    if (info.width <= 0 || info.height <= 0) {
      return null
    }
    val rotated = info.rotation == 90 || info.rotation == 270
    val displayWidth = if (rotated) info.height else info.width
    val displayHeight = if (rotated) info.width else info.height
    val shortSide = min(displayWidth, displayHeight)
    if (shortSide <= MAX_SHORT_SIDE) {
      return null
    }
    val scale = MAX_SHORT_SIDE.toDouble() / shortSide
    return Pair(even(displayWidth * scale), even(displayHeight * scale))
  }

  private fun even(value: Double): Int {
    val rounded = max(16, value.roundToInt())
    return rounded - rounded % 2
  }

  private fun toUri(path: String): Uri {
    val trimmed = path.trim()
    return if (trimmed.contains("://")) Uri.parse(trimmed) else Uri.fromFile(File(trimmed))
  }

  companion object {
    private const val VIDEO_BITRATE = 1_200_000
    private const val MAX_SHORT_SIDE = 720
    /** Container bitrate at or under this (and ≤ 720p): upload as is when there is no cut. */
    private const val PASSTHROUGH_BITRATE = 1_600_000L
  }
}
