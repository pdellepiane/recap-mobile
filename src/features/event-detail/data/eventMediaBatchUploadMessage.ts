import type {
  EventMediaBatchUploadResult,
  EventMediaUploadErrorCode,
} from '@/src/features/events/data/eventMediaBatchUpload';
import type { TFunction } from 'i18next';
import { Alert } from 'react-native';

/** i18n key suffix per error code (`eventDetail.mediaBatchErrors.<suffix>`). */
const ERROR_KEY: Record<EventMediaUploadErrorCode, string> = {
  INVALID_FILE: 'invalidFile',
  UNSUPPORTED_TYPE: 'unsupportedType',
  FILE_TOO_LARGE: 'fileTooLarge',
  VIDEO_UPLOADS_DISABLED: 'videoUploadsDisabled',
  VIDEO_LIMIT_REACHED: 'videoLimitReached',
  INVALID_VIDEO: 'invalidVideo',
  VIDEO_TOO_LONG: 'videoTooLong',
  STORAGE_ERROR: 'storageError',
  STORAGE_EXPIRED: 'storageExpired',
  BATCH_REJECTED: 'batchRejected',
  NOT_PROCESSED: 'notProcessed',
  UPLOAD_FAILED: 'uploadFailed',
};

/** One line per distinct failure reason, e.g. "2 videos are too long." */
export function eventMediaBatchFailureLines(
  result: EventMediaBatchUploadResult,
  t: TFunction,
): string[] {
  const counts = new Map<EventMediaUploadErrorCode, number>();
  result.outcomes.forEach((outcome) => {
    if (outcome.ok) {
      return;
    }
    const code = outcome.errorCode ?? 'UPLOAD_FAILED';
    counts.set(code, (counts.get(code) ?? 0) + 1);
  });
  return [...counts.entries()].map(([code, count]) =>
    t(`eventDetail.mediaBatchErrors.${ERROR_KEY[code] ?? 'uploadFailed'}`, { count }),
  );
}

/**
 * Success toast when everything went up; otherwise an alert that says how many files made it
 * and why the rest failed. Returns true when at least one file was stored.
 */
export function presentEventMediaBatchUploadResult(
  result: EventMediaBatchUploadResult,
  t: TFunction,
  showSuccessToast: (message: string) => void,
): boolean {
  const total = result.outcomes.length;
  const pointsLine =
    result.pointsEarned > 0 ? t('challenges.pointsEarned', { points: result.pointsEarned }) : '';

  if (total > 0 && result.failed === 0) {
    const message = t('eventDetail.mediaBatchSuccess', { count: result.uploaded });
    showSuccessToast(pointsLine ? `${message} · ${pointsLine}` : message);
    return true;
  }

  const storageExpired = result.outcomes.some((o) => o.errorCode === 'STORAGE_EXPIRED');
  const title =
    result.uploaded === 0
      ? t(
          storageExpired
            ? 'eventDetail.mediaBatchStorageExpiredTitle'
            : 'eventDetail.mediaUploadErrorTitle',
        )
      : t('eventDetail.mediaBatchPartialTitle', { uploaded: result.uploaded, total });
  const lines = eventMediaBatchFailureLines(result, t);
  if (pointsLine) {
    lines.push(pointsLine);
  }
  Alert.alert(title, lines.join('\n'), [{ text: t('common.ok') }]);
  return result.uploaded > 0;
}
