import type { EventMediaUploadParams } from '@/src/core/api/types/eventMedia';

type ReactNativeFormDataFile = {
  uri: string;
  type: string;
  name: string;
};

export type EventMediaKind = 'photo' | 'video';

const VIDEO_MIME_BY_EXTENSION: Record<string, string> = {
  mp4: 'video/mp4',
  m4v: 'video/x-m4v',
  mov: 'video/quicktime',
  qt: 'video/quicktime',
  '3gp': 'video/3gpp',
  webm: 'video/webm',
  mkv: 'video/x-matroska',
};

const IMAGE_MIME_BY_EXTENSION: Record<string, string> = {
  png: 'image/png',
  webp: 'image/webp',
  heic: 'image/heic',
  heif: 'image/heif',
  gif: 'image/gif',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
};

function fileExtension(fileUri: string): string {
  const lower = fileUri.split('?')[0]?.toLowerCase() ?? '';
  const segment = lower.split('/').pop() ?? '';
  const dot = segment.lastIndexOf('.');
  return dot >= 0 ? segment.slice(dot + 1) : '';
}

/** True when the local file name or MIME type looks like a video. */
export function isVideoUpload(fileUri: string, mimeType?: string | null): boolean {
  if (mimeType?.toLowerCase().startsWith('video/')) {
    return true;
  }
  return fileExtension(fileUri) in VIDEO_MIME_BY_EXTENSION;
}

export function inferEventMediaMimeType(fileUri: string): string {
  const ext = fileExtension(fileUri);
  return VIDEO_MIME_BY_EXTENSION[ext] ?? IMAGE_MIME_BY_EXTENSION[ext] ?? 'image/jpeg';
}

function inferFileName(fileUri: string, fallback: string): string {
  const segment = fileUri.split('?')[0]?.split('/').pop();
  if (segment && segment.includes('.')) {
    return segment;
  }
  return fallback;
}

function formDataFile(params: {
  fileUri: string;
  mimeType?: string;
  fileName?: string;
}): ReactNativeFormDataFile {
  const type = params.mimeType ?? inferEventMediaMimeType(params.fileUri);
  return {
    uri: params.fileUri,
    type,
    name:
      params.fileName ??
      inferFileName(params.fileUri, type.startsWith('video/') ? 'video.mp4' : 'photo.jpg'),
  };
}

/** Builds multipart/form-data for POST /api/events/:id/media. */
export function buildEventMediaFormData(params: EventMediaUploadParams): FormData {
  const formData = new FormData();
  formData.append('file', formDataFile(params) as unknown as Blob);

  const answerPhotoId = params.event_challenge_answer_photo_id;
  if (answerPhotoId != null && answerPhotoId > 0) {
    formData.append('event_challenge_answer_photo_id', String(answerPhotoId));
  }

  return formData;
}

/** Builds multipart/form-data for POST /api/events/:id/media/batch (`files[]`, order kept). */
export function buildEventMediaBatchFormData(
  files: { fileUri: string; mimeType?: string; fileName?: string }[],
): FormData {
  const formData = new FormData();
  files.forEach((file) => {
    formData.append('files[]', formDataFile(file) as unknown as Blob);
  });
  return formData;
}
