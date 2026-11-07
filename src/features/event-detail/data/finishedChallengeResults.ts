import { resolveApiAssetUrl } from '@/src/core/api/resolveApiAssetUrl';
import type {
  EventMediaApiItem,
  EventRecapApiData,
  EventRecapChallengeClosedNoAnswerApi,
  EventRecapChallengeClosedWithAnswerApi,
  EventRecapChallengeOpenApi,
  EventRecapChallengeOptionApi,
  EventRecapChallengePhotoApi,
} from '@/src/core/api/types';
import { getCachedEventAlbumPhoto } from '@/src/features/event-detail/data/eventAlbumPhotoCache';
import type { EventChallengeQuiz } from '@/src/features/event-detail/data/eventChallengeQuiz';
import { isMediaLikedByMe, normalizeMediaLikesCount } from '@/src/features/events/data/eventMediaMap';

export type FinishedChallengeGuest = {
  id: string;
  name: string;
  avatarUrl: string | null;
};

export type FinishedQuizOptionResult = {
  id: string;
  label: string;
  count: number;
  percent: number;
  isCorrect: boolean;
  guests: FinishedChallengeGuest[];
};

export type FinishedQuizResult = {
  kind: 'quiz';
  id: string;
  question: string;
  totalAnswers: number;
  options: FinishedQuizOptionResult[];
};

export type FinishedPhotoResultItem = {
  id: string;
  imageUrl: string;
  likes: number;
  likedByMe: boolean;
  authorName: string;
  authorAvatarUrl: string | null;
};

export type FinishedPhotoResult = {
  kind: 'photo';
  id: string;
  question: string;
  photos: FinishedPhotoResultItem[];
};

export type FinishedChallengeSnapshot = {
  quizzes: FinishedQuizResult[];
  photos: FinishedPhotoResult[];
};

const snapshots = new Map<string, FinishedChallengeSnapshot>();
const snapshotListeners = new Set<() => void>();
/** Likes from POST …/likes. Recap often returns `liked_by_me: null`, so this must survive the next snapshot. */
const likeOverrides = new Map<string, Map<string, { liked: boolean; likes: number }>>();

function emitFinishedChallengeSnapshot(): void {
  snapshotListeners.forEach((listener) => listener());
}

export function subscribeFinishedChallengeSnapshot(listener: () => void): () => void {
  snapshotListeners.add(listener);
  return () => {
    snapshotListeners.delete(listener);
  };
}

export function getFinishedChallengeSnapshot(eventId: string): FinishedChallengeSnapshot | null {
  return snapshots.get(eventId) ?? null;
}

function rememberPhotoLike(
  eventId: string,
  photoId: string,
  liked: boolean,
  likes: number,
): void {
  let byPhoto = likeOverrides.get(eventId);
  if (!byPhoto) {
    byPhoto = new Map();
    likeOverrides.set(eventId, byPhoto);
  }
  byPhoto.set(photoId, { liked, likes });
}

/**
 * Recap challenge photos come back with `liked_by_me: null`.
 * The album media list has the real flag, and a like tap is kept in `likeOverrides`.
 */
function withKnownPhotoLikes(
  eventId: string,
  snapshot: FinishedChallengeSnapshot,
): FinishedChallengeSnapshot {
  const overrides = likeOverrides.get(eventId);
  let changed = false;
  const photos = snapshot.photos.map((challenge) => {
    let challengeChanged = false;
    const nextPhotos = challenge.photos.map((photo) => {
      const override = overrides?.get(photo.id);
      const cached = getCachedEventAlbumPhoto(eventId, photo.id);
      const liked = override?.liked ?? (cached ? cached.likedByMe === true : photo.likedByMe);
      const likes = override?.likes ?? (cached ? Math.max(photo.likes, cached.likes) : photo.likes);
      if (photo.likedByMe === liked && photo.likes === likes) {
        return photo;
      }
      challengeChanged = true;
      changed = true;
      return { ...photo, likedByMe: liked, likes };
    });
    return challengeChanged ? { ...challenge, photos: nextPhotos } : challenge;
  });
  return changed ? { ...snapshot, photos } : snapshot;
}

export function setFinishedChallengeSnapshot(
  eventId: string,
  snapshot: FinishedChallengeSnapshot,
): void {
  snapshots.set(eventId, withKnownPhotoLikes(eventId, snapshot));
  emitFinishedChallengeSnapshot();
}

/** Re-read album-cache likes after the media list arrives or a like is toggled there. */
export function reapplyFinishedPhotoLikes(eventId: string): void {
  const current = snapshots.get(eventId);
  if (!current) {
    return;
  }
  const next = withKnownPhotoLikes(eventId, current);
  if (next === current) {
    return;
  }
  snapshots.set(eventId, next);
  emitFinishedChallengeSnapshot();
}

export function patchFinishedPhotoLike(
  eventId: string,
  photoId: string,
  liked: boolean,
  likes: number,
): void {
  rememberPhotoLike(eventId, photoId, liked, likes);
  const current = snapshots.get(eventId);
  if (!current) {
    return;
  }
  snapshots.set(eventId, {
    ...current,
    photos: current.photos.map((challenge) => ({
      ...challenge,
      photos: challenge.photos.map((photo) =>
        photo.id === photoId ? { ...photo, likedByMe: liked, likes } : photo,
      ),
    })),
  });
  emitFinishedChallengeSnapshot();
}

function asCount(value: unknown): number {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return Math.max(0, Math.floor(value));
  }
  if (typeof value === 'string') {
    const parsed = Number(value.trim());
    if (Number.isFinite(parsed)) {
      return Math.max(0, Math.floor(parsed));
    }
  }
  return 0;
}

function percentShares(counts: number[]): number[] {
  const total = counts.reduce((sum, count) => sum + count, 0);
  if (total <= 0) {
    return counts.map(() => 0);
  }
  const raw = counts.map((count) => (count / total) * 100);
  const rounded = raw.map((value) => Math.floor(value));
  let remainder = 100 - rounded.reduce((sum, value) => sum + value, 0);
  raw
    .map((value, index) => ({ index, fraction: value - Math.floor(value) }))
    .sort((a, b) => b.fraction - a.fraction)
    .forEach(({ index }) => {
      if (remainder > 0) {
        rounded[index] += 1;
        remainder -= 1;
      }
    });
  return rounded;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' ? (value as Record<string, unknown>) : null;
}

function textField(row: Record<string, unknown> | null, key: string): string {
  const value = row?.[key];
  return typeof value === 'string' ? value.trim() : '';
}

function personName(row: Record<string, unknown>, nested: Record<string, unknown> | null): string {
  const direct =
    textField(row, 'name') ||
    textField(row, 'full_name') ||
    textField(row, 'guest_name') ||
    textField(nested, 'name') ||
    textField(nested, 'full_name');
  if (direct) {
    return direct;
  }
  const first = textField(row, 'first_name') || textField(nested, 'first_name');
  const last =
    textField(row, 'last_name') ||
    textField(row, 'lastname') ||
    textField(nested, 'last_name') ||
    textField(nested, 'lastname');
  return [first, last].filter(Boolean).join(' ');
}

function personAvatar(row: Record<string, unknown>, nested: Record<string, unknown> | null): string {
  return (
    textField(row, 'avatar') ||
    textField(row, 'avatar_url') ||
    textField(nested, 'avatar') ||
    textField(nested, 'avatar_url')
  );
}

/** Accepts a guest array or a paginated `{ data: [] }` wrapper. */
function guestItems(value: unknown): unknown[] {
  if (Array.isArray(value)) {
    return value;
  }
  const row = asRecord(value);
  if (Array.isArray(row?.data)) {
    return row.data;
  }
  return [];
}

function guestsFromUnknown(value: unknown): FinishedChallengeGuest[] {
  const guests: FinishedChallengeGuest[] = [];
  guestItems(value).forEach((item, index) => {
    const row = asRecord(item);
    if (!row) {
      return;
    }
    const nested = asRecord(row.guest) ?? asRecord(row.user);
    const name = personName(row, nested);
    if (!name) {
      return;
    }
    const idSource = row.id ?? nested?.id ?? row.guest_id;
    const avatar = personAvatar(row, nested);
    guests.push({
      id: idSource != null && String(idSource).trim() ? String(idSource) : `${name}-${index}`,
      name,
      avatarUrl: avatar ? resolveApiAssetUrl(avatar) : null,
    });
  });
  return guests;
}

function optionGuests(item: EventRecapChallengeOptionApi): FinishedChallengeGuest[] {
  const row = item as EventRecapChallengeOptionApi & { guests?: unknown; answers?: unknown };
  const guests = guestsFromUnknown(row.guests);
  const answers = guestsFromUnknown(row.answers);
  return answers.length > guests.length ? answers : guests;
}

function quizFromOptions(
  id: string,
  question: string,
  options: EventRecapChallengeOptionApi[] | undefined,
  correctOptionId: string | null,
): FinishedQuizResult | null {
  const rows = Array.isArray(options) ? options.filter((item) => item && item.option?.trim()) : [];
  if (!id || rows.length === 0) {
    return null;
  }
  const counts = rows.map((item) => asCount(item.total_answers));
  const percents = percentShares(counts);
  const mapped = rows.map((item, index) => ({
    id: String(item.id),
    label: item.option.trim(),
    count: counts[index] ?? 0,
    percent: percents[index] ?? 0,
    isCorrect: correctOptionId != null && String(item.id) === correctOptionId,
    guests: optionGuests(item),
  }));
  return {
    kind: 'quiz',
    id,
    question,
    totalAnswers: counts.reduce((sum, count) => sum + count, 0),
    options: mapped,
  };
}

function mapClosed(
  item: EventRecapChallengeClosedWithAnswerApi | EventRecapChallengeClosedNoAnswerApi,
  withCorrect: boolean,
): FinishedQuizResult | null {
  if (typeof item.id !== 'number') {
    return null;
  }
  const correctId =
    withCorrect && 'correct_option' in item && item.correct_option?.id != null
      ? String(item.correct_option.id)
      : null;
  return quizFromOptions(
    String(item.id),
    item.question?.trim() || item.title?.trim() || '',
    item.options,
    correctId,
  );
}

function mapOpen(item: EventRecapChallengeOpenApi): FinishedQuizResult | null {
  if (typeof item.id !== 'number' || !Array.isArray(item.answers)) {
    return null;
  }
  const answers = item.answers.filter((answer) => answer?.text?.trim());
  if (answers.length === 0) {
    return null;
  }
  const counts = answers.map((answer) => asCount(answer.total_answers));
  const percents = percentShares(counts);
  return {
    kind: 'quiz',
    id: String(item.id),
    question: item.question?.trim() || item.title?.trim() || '',
    totalAnswers: counts.reduce((sum, count) => sum + count, 0),
    options: answers.map((answer, index) => ({
      id: `open-${index}`,
      label: answer.text.trim(),
      count: counts[index] ?? 0,
      percent: percents[index] ?? 0,
      isCorrect: false,
      guests: guestsFromUnknown((answer as { guests?: unknown }).guests),
    })),
  };
}

function isPhoto(value: unknown): value is EventMediaApiItem {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const item = value as EventMediaApiItem;
  const type = (item.type ?? 'photo').trim().toLowerCase();
  return type === 'photo' && Boolean(item.path?.trim()) && typeof item.id === 'number';
}

function mapPhoto(item: EventRecapChallengePhotoApi): FinishedPhotoResult | null {
  if (typeof item.id !== 'number') {
    return null;
  }
  const photos = Array.isArray(item.top_photos) ? item.top_photos.filter(isPhoto) : [];
  return {
    kind: 'photo',
    id: String(item.id),
    question: item.question?.trim() || item.title?.trim() || '',
    photos: photos.map((photo) => {
      const avatar =
        photo.guest &&
        'avatar' in photo.guest &&
        typeof (photo.guest as { avatar?: unknown }).avatar === 'string'
          ? (photo.guest as { avatar: string }).avatar.trim()
          : '';
      return {
        id: String(photo.id),
        imageUrl: resolveApiAssetUrl(photo.path),
        likes: normalizeMediaLikesCount(photo.likes_count),
        likedByMe: isMediaLikedByMe(photo.liked_by_me),
        authorName: photo.guest?.name?.trim() || '',
        authorAvatarUrl: avatar ? resolveApiAssetUrl(avatar) : null,
      };
    }),
  };
}

function pushQuiz(target: FinishedQuizResult[], item: FinishedQuizResult | null) {
  if (item) {
    target.push(item);
  }
}

/** Results from GET /api/events/:id/recap challenge buckets (not the recap story fixtures). */
export function mapFinishedChallengeSnapshot(data: EventRecapApiData): FinishedChallengeSnapshot {
  const challenges = data.challenges;
  const quizzes: FinishedQuizResult[] = [];
  const photos: FinishedPhotoResult[] = [];
  if (challenges && typeof challenges === 'object') {
    for (const item of challenges.closed_with_answer ?? []) {
      pushQuiz(quizzes, mapClosed(item, true));
    }
    for (const item of challenges.closed_no_answer ?? []) {
      pushQuiz(quizzes, mapClosed(item, false));
    }
    for (const item of challenges.open ?? []) {
      pushQuiz(quizzes, mapOpen(item));
    }
    for (const item of challenges.photo ?? []) {
      const photo = mapPhoto(item);
      if (photo) {
        photos.push(photo);
      }
    }
  }
  return { quizzes, photos };
}

export function quizResultFromSeed(quiz: EventChallengeQuiz): FinishedQuizResult {
  const percents = percentShares(quiz.options.map(() => 0));
  return {
    kind: 'quiz',
    id: quiz.challengeId,
    question: quiz.question,
    totalAnswers: 0,
    options: quiz.options.map((label, index) => ({
      id: String(quiz.optionIds[index] ?? index + 1),
      label,
      count: 0,
      percent: percents[index] ?? 0,
      isCorrect: quiz.correctIndex === index,
      guests: [],
    })),
  };
}

export function quizResultForChallenge(
  snapshot: FinishedChallengeSnapshot | null,
  challengeId: string,
  quiz: EventChallengeQuiz | null,
): FinishedQuizResult | null {
  const remote = snapshot?.quizzes.find((item) => item.id === challengeId) ?? null;
  if (remote && remote.options.length > 0) {
    return remote;
  }
  if (quiz && quiz.challengeId === challengeId && quiz.options.length > 0) {
    return quizResultFromSeed(quiz);
  }
  return remote;
}

export function photoResultForChallenge(
  snapshot: FinishedChallengeSnapshot | null,
  challengeId: string,
  fallbackQuestion: string,
): FinishedPhotoResult | null {
  const remote = snapshot?.photos.find((item) => item.id === challengeId) ?? null;
  if (remote) {
    return remote.question ? remote : { ...remote, question: fallbackQuestion };
  }
  if (!fallbackQuestion) {
    return null;
  }
  return { kind: 'photo', id: challengeId, question: fallbackQuestion, photos: [] };
}
