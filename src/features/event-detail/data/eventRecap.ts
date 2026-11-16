/** Recap viewer groups from GET /api/events/:id/recap. At most four stories. */
import type { RankingRow } from './eventRanking';

export const RECAP_GROUP_KEYS = ['gallery', 'topPhotos', 'challenges', 'ranking'] as const;

export type RecapGroupKey = (typeof RECAP_GROUP_KEYS)[number];

export type RecapSettings = Record<RecapGroupKey, boolean>;

export type RecapPhoto = {
  id: string;
  /** Photo URL, or the video thumbnail (may be empty while the server builds it). */
  imageUrl: string;
  likes: number;
  /** Gallery only: set when this item is a video. */
  videoUrl?: string;
  /** Video length in ms when the API reports it. */
  durationMs?: number;
};

export const RECAP_GALLERY_PHOTO_MS = 3400;
export const RECAP_GALLERY_CROSSFADE_START = 0.74;
/** Crossfade length between gallery items (same as the photo-to-photo fade). */
const RECAP_GALLERY_CROSSFADE_MS = (1 - RECAP_GALLERY_CROSSFADE_START) * RECAP_GALLERY_PHOTO_MS;
/** Gallery videos play for their length, bounded so the montage keeps moving. */
export const RECAP_GALLERY_VIDEO_MIN_MS = 3000;
export const RECAP_GALLERY_VIDEO_MAX_MS = 15_000;
export const RECAP_GALLERY_VIDEO_FALLBACK_MS = 8000;

export function isRecapVideo(photo: RecapPhoto | undefined): boolean {
  return Boolean(photo?.videoUrl);
}

/** On-screen time for one gallery item. */
export function recapGalleryItemMs(photo: RecapPhoto): number {
  if (!photo.videoUrl) {
    return RECAP_GALLERY_PHOTO_MS;
  }
  const ms =
    photo.durationMs && photo.durationMs > 0 ? photo.durationMs : RECAP_GALLERY_VIDEO_FALLBACK_MS;
  return Math.min(RECAP_GALLERY_VIDEO_MAX_MS, Math.max(RECAP_GALLERY_VIDEO_MIN_MS, ms));
}

/**
 * Per-item durations for the gallery montage.
 * `uniform` (share export) gives every item the same beat, matching {@link recapShareVideoDurationMs}.
 */
export function recapGalleryDurations(photos: RecapPhoto[], uniform = false): number[] {
  return photos.map((photo) => (uniform ? RECAP_GALLERY_PHOTO_MS : recapGalleryItemMs(photo)));
}

/** Index of the gallery item showing at `progress` with weighted durations. */
export function recapGalleryIndexAt(progress: number, durations: readonly number[]): number {
  return galleryPosition(progress, durations).index;
}

function galleryPosition(
  progress: number,
  durations: readonly number[],
): { index: number; local: number; starts: number[]; total: number } {
  const safe = durations.length > 0 ? durations.map((d) => Math.max(1, d)) : [1];
  const starts: number[] = [];
  let total = 0;
  safe.forEach((d) => {
    starts.push(total);
    total += d;
  });
  const elapsed = Math.min(1, Math.max(0, progress)) * total;
  let index = safe.length - 1;
  for (let i = 0; i < safe.length; i += 1) {
    if (elapsed < starts[i] + safe[i]) {
      index = i;
      break;
    }
  }
  const local = Math.min(1, Math.max(0, (elapsed - starts[index]) / safe[index]));
  return { index, local, starts, total };
}
export const RECAP_CARD_MS = 5500;
/** Paint wait after the share frame remounts, before recording starts. */
export const RECAP_SHARE_SETTLE_MS = 180;
export const RECAP_SHARE_PHOTO_BEAT_MS = 2200;
export const RECAP_SHARE_CARD_BEAT_MS = 3200;

export type RecapGalleryBeat = {
  /** Item that owns the current time slot (videos play while they are current). */
  currentIndex: number;
  evenIndex: number;
  oddIndex: number;
  evenOpacity: number;
  oddOpacity: number;
  evenLocal: number;
  oddLocal: number;
};

export type RecapGallerySlide = {
  id: string;
  group: 'gallery';
  kind: 'gallery';
  photos: RecapPhoto[];
};

export type RecapTopPhotosSlide = {
  id: string;
  group: 'topPhotos';
  kind: 'topPhotos';
  photos: RecapPhoto[];
};

export type RecapChallengeOption = {
  id: string;
  label: string;
  totalAnswers: number;
};

export type RecapChallengeClosedWithAnswer = {
  variant: 'closedWithAnswer';
  id: string;
  title: string;
  question: string;
  options: RecapChallengeOption[];
  correctOptionId: string;
  totalCorrect: number;
  totalWrong: number;
};

export type RecapChallengeClosedNoAnswer = {
  variant: 'closedNoAnswer';
  id: string;
  title: string;
  question: string;
  options: RecapChallengeOption[];
};

export type RecapChallengePhoto = {
  variant: 'photo';
  id: string;
  title: string;
  question: string;
  topPhotoUrls: string[];
};

export type RecapChallengeOpenAnswer = {
  text: string;
  totalAnswers: number;
};

export type RecapChallengeOpen = {
  variant: 'open';
  id: string;
  title: string;
  question: string;
  answers: RecapChallengeOpenAnswer[];
};

export type RecapChallenge =
  | RecapChallengeClosedWithAnswer
  | RecapChallengeClosedNoAnswer
  | RecapChallengePhoto
  | RecapChallengeOpen;

/** `hardest` teaser card, `summary` per-option bars, or the challenge's own `card`. */
export type RecapChallengeFrameLayout = 'hardest' | 'summary' | 'card';

export type RecapChallengeFrame = {
  key: string;
  layout: RecapChallengeFrameLayout;
  challenge: RecapChallenge;
};

export type RecapChallengesSlide = {
  id: string;
  group: 'challenges';
  kind: 'challenges';
  challenges: RecapChallenge[];
  frames: RecapChallengeFrame[];
};

export type RecapRankingSlide = {
  id: string;
  group: 'ranking';
  kind: 'ranking';
  rankings: RankingRow[];
};

export type RecapSlide =
  | RecapGallerySlide
  | RecapTopPhotosSlide
  | RecapChallengesSlide
  | RecapRankingSlide;

export type EventRecapBundle = {
  settings: RecapSettings;
  slides: RecapSlide[];
};

export const DEFAULT_RECAP_SETTINGS: RecapSettings = {
  gallery: true,
  topPhotos: true,
  challenges: true,
  ranking: true,
};

function closedQuizCorrectRate(challenge: RecapChallengeClosedWithAnswer): number {
  const total = challenge.totalCorrect + challenge.totalWrong;
  return total > 0 ? challenge.totalCorrect / total : 1;
}

/** More wrong answers first. Same wrong count: the lower correct rate is harder. */
export function compareClosedQuizDifficulty(
  a: RecapChallengeClosedWithAnswer,
  b: RecapChallengeClosedWithAnswer,
): number {
  if (a.totalWrong !== b.totalWrong) {
    return b.totalWrong - a.totalWrong;
  }
  return closedQuizCorrectRate(a) - closedQuizCorrectRate(b);
}

function hardestClosedQuiz(challenges: RecapChallenge[]): RecapChallengeClosedWithAnswer | null {
  let hardest: RecapChallengeClosedWithAnswer | null = null;
  for (const challenge of challenges) {
    if (challenge.variant !== 'closedWithAnswer') {
      continue;
    }
    if (!hardest || compareClosedQuizDifficulty(challenge, hardest) < 0) {
      hardest = challenge;
    }
  }
  return hardest;
}

/**
 * The closed quiz with the most incorrect answers is “El reto más difícil”, then its summary.
 * Other closed quizzes, and polls with no correct answer, get a summary only.
 */
export function recapChallengeFrames(challenges: RecapChallenge[]): RecapChallengeFrame[] {
  const hardestId = hardestClosedQuiz(challenges)?.id;

  return challenges.flatMap((challenge): RecapChallengeFrame[] => {
    if (challenge.variant === 'closedWithAnswer') {
      const summary: RecapChallengeFrame = {
        key: `${challenge.id}-summary`,
        layout: 'summary',
        challenge,
      };
      if (challenge.id !== hardestId) {
        return [summary];
      }
      return [{ key: `${challenge.id}-hardest`, layout: 'hardest', challenge }, summary];
    }
    if (challenge.variant === 'closedNoAnswer') {
      return [{ key: `${challenge.id}-summary`, layout: 'summary', challenge }];
    }
    return [{ key: `${challenge.id}-card`, layout: 'card', challenge }];
  });
}

export type RecapChallengeOptionShare = {
  id: string;
  label: string;
  percent: number;
  isCorrect: boolean;
};

/** Option share of all answers, rounded so the column sums to 100. */
export function recapChallengeOptionShares(
  challenge: RecapChallengeClosedWithAnswer | RecapChallengeClosedNoAnswer,
): RecapChallengeOptionShare[] {
  const correctId =
    challenge.variant === 'closedWithAnswer' && challenge.correctOptionId
      ? challenge.correctOptionId
      : null;
  const total = challenge.options.reduce((sum, option) => sum + option.totalAnswers, 0);
  const raw = challenge.options.map((option) =>
    total > 0 ? (option.totalAnswers / total) * 100 : 0,
  );
  const rounded = raw.map(Math.floor);
  let remainder = total > 0 ? 100 - rounded.reduce((sum, value) => sum + value, 0) : 0;
  raw
    .map((value, index) => ({ index, fraction: value - Math.floor(value) }))
    .sort((a, b) => b.fraction - a.fraction)
    .forEach(({ index }) => {
      if (remainder > 0) {
        rounded[index] += 1;
        remainder -= 1;
      }
    });
  return challenge.options.map((option, index) => ({
    id: option.id,
    label: option.label,
    percent: rounded[index],
    isCorrect: correctId != null && option.id === correctId,
  }));
}

export function toggleRecapGroup(settings: RecapSettings, group: RecapGroupKey): RecapSettings {
  return { ...settings, [group]: !settings[group] };
}

export function isRecapGallerySlide(slide: RecapSlide): slide is RecapGallerySlide {
  return slide.kind === 'gallery';
}

export function isRecapTopPhotosSlide(slide: RecapSlide): slide is RecapTopPhotosSlide {
  return slide.kind === 'topPhotos';
}

export function isRecapChallengesSlide(slide: RecapSlide): slide is RecapChallengesSlide {
  return slide.kind === 'challenges';
}

export function isRecapRankingSlide(slide: RecapSlide): slide is RecapRankingSlide {
  return slide.kind === 'ranking';
}

export function recapStoryDurationMs(slide: RecapSlide): number {
  if (slide.kind === 'gallery') {
    const total = recapGalleryDurations(slide.photos).reduce((sum, ms) => sum + ms, 0);
    return Math.max(RECAP_GALLERY_PHOTO_MS, total);
  }
  if (slide.kind === 'topPhotos') {
    return Math.max(RECAP_GALLERY_PHOTO_MS, slide.photos.length * RECAP_GALLERY_PHOTO_MS);
  }
  if (slide.kind === 'challenges') {
    return Math.max(RECAP_CARD_MS, slide.frames.length * RECAP_CARD_MS);
  }
  return RECAP_CARD_MS;
}

export function recapIndexFromProgress(progress: number, count: number): number {
  if (count <= 1) {
    return 0;
  }
  return Math.min(count - 1, Math.floor(progress * count));
}

export function recapShareImageUrl(slide: RecapSlide, progress: number): string {
  if (slide.kind === 'gallery' || slide.kind === 'topPhotos') {
    const photo = slide.photos[recapIndexFromProgress(progress, slide.photos.length)];
    return photo?.imageUrl.trim() ?? '';
  }
  return '';
}

/** Beats in the current story, one per photo or card shown on screen. */
export function recapStoryFrameCount(slide: RecapSlide): number {
  if (slide.kind === 'gallery' || slide.kind === 'topPhotos') {
    return slide.photos.length;
  }
  if (slide.kind === 'challenges') {
    return slide.frames.length;
  }
  return slide.rankings.length > 0 ? 1 : 0;
}

/** Shared video plays the story faster than on screen so the export stays short. */
export function recapShareVideoDurationMs(slide: RecapSlide): number {
  const beatMs =
    slide.kind === 'gallery' || slide.kind === 'topPhotos'
      ? RECAP_SHARE_PHOTO_BEAT_MS
      : RECAP_SHARE_CARD_BEAT_MS;
  return Math.max(1, recapStoryFrameCount(slide)) * beatMs;
}

/** Remote photos to warm before capturing the on-screen frames. */
export function recapStoryFrameUrls(slide: RecapSlide): string[] {
  if (slide.kind === 'gallery' || slide.kind === 'topPhotos') {
    return slide.photos.map((photo) => photo.imageUrl.trim()).filter(Boolean);
  }
  if (slide.kind === 'challenges') {
    const urls: string[] = [];
    slide.challenges.forEach((challenge) => {
      if (challenge.variant !== 'photo') {
        return;
      }
      const url = challenge.topPhotoUrls[0]?.trim() ?? '';
      if (url) {
        urls.push(url);
      }
    });
    return urls;
  }
  return [];
}

/** Photo used as the swipe-down frost (current slide, or first available still). */
export function recapBackdropImageUrl(slide: RecapSlide, progress: number): string {
  if (slide.kind === 'gallery') {
    const index = recapGalleryIndexAt(progress, recapGalleryDurations(slide.photos));
    const current = slide.photos[index]?.imageUrl.trim() ?? '';
    return current || slidePhotoUrls(slide, 1)[0] || '';
  }
  return recapShareImageUrl(slide, progress) || slidePhotoUrls(slide, 1)[0] || '';
}

function pushPhotoUrl(urls: string[], url: string | undefined): void {
  const trimmed = url?.trim() ?? '';
  if (trimmed) {
    urls.push(trimmed);
  }
}

function slidePhotoUrls(slide: RecapSlide, limit?: number): string[] {
  const urls: string[] = [];
  if (slide.kind === 'gallery' || slide.kind === 'topPhotos') {
    const photos = limit == null ? slide.photos : slide.photos.slice(0, limit);
    photos.forEach((photo) => pushPhotoUrl(urls, photo.imageUrl));
    return urls;
  }
  if (slide.kind === 'challenges') {
    for (const challenge of slide.challenges) {
      if (challenge.variant !== 'photo') {
        continue;
      }
      const photos =
        limit == null ? challenge.topPhotoUrls : challenge.topPhotoUrls.slice(0, limit);
      photos.forEach((url) => pushPhotoUrl(urls, url));
      if (limit != null && urls.length >= limit) {
        break;
      }
    }
  }
  return urls;
}

/** First photos the viewer shows — prefetch these before opening. */
export function recapOpeningImageUrls(bundle: EventRecapBundle): string[] {
  const first = bundle.slides[0];
  if (!first) {
    return [];
  }
  const urls = slidePhotoUrls(first, 2);
  const second = bundle.slides[1];
  if (second) {
    slidePhotoUrls(second, 1).forEach((url) => pushPhotoUrl(urls, url));
  }
  return [...new Set(urls)];
}

export function recapAllPhotoUrls(bundle: EventRecapBundle): string[] {
  const urls: string[] = [];
  bundle.slides.forEach((slide) => {
    slidePhotoUrls(slide).forEach((url) => pushPhotoUrl(urls, url));
  });
  return [...new Set(urls)];
}

function photoLocal(progress: number, count: number, index: number): number {
  if (count <= 1) {
    return progress;
  }
  return Math.min(1, Math.max(0, progress * count - index));
}

/**
 * Dual-buffer beat for the gallery montage (even/odd layers + Ken Burns local).
 * Pass `durations` (one per item) when items have different lengths, e.g. videos.
 */
export function recapGalleryBeat(
  progress: number,
  count: number,
  durations?: readonly number[],
): RecapGalleryBeat {
  const n = Math.max(1, count);
  const clamped = Math.min(1, Math.max(0, progress));
  if (!durations || durations.length !== count) {
    return uniformGalleryBeat(clamped, n);
  }
  const { index: currentIndex, local, starts, total } = galleryPosition(clamped, durations);
  const isLast = currentIndex >= n - 1;
  const nextIndex = isLast ? currentIndex : currentIndex + 1;
  const currentMs = Math.max(1, durations[currentIndex] ?? 1);
  const fadeStart = Math.max(0, 1 - RECAP_GALLERY_CROSSFADE_MS / currentMs);
  const span = 1 - fadeStart;
  const rawFade = isLast || span <= 0 ? 0 : Math.min(1, Math.max(0, (local - fadeStart) / span));
  const elapsed = clamped * total;
  const itemLocal = (i: number) =>
    Math.min(1, Math.max(0, (elapsed - starts[i]) / Math.max(1, durations[i] ?? 1)));
  return dualBuffer(currentIndex, nextIndex, rawFade, itemLocal);
}

function uniformGalleryBeat(clamped: number, n: number): RecapGalleryBeat {
  const t = clamped * n;
  const currentIndex = Math.min(n - 1, Math.floor(t));
  const local = n === 1 ? clamped : Math.min(1, t - currentIndex);
  const isLast = currentIndex >= n - 1;
  const nextIndex = isLast ? currentIndex : currentIndex + 1;
  const span = 1 - RECAP_GALLERY_CROSSFADE_START;
  const rawFade =
    isLast || span <= 0
      ? 0
      : Math.min(1, Math.max(0, (local - RECAP_GALLERY_CROSSFADE_START) / span));
  return dualBuffer(currentIndex, nextIndex, rawFade, (i) => photoLocal(clamped, n, i));
}

function dualBuffer(
  currentIndex: number,
  nextIndex: number,
  rawFade: number,
  localFor: (index: number) => number,
): RecapGalleryBeat {
  const fade = rawFade * rawFade * (3 - 2 * rawFade);
  const currentIsEven = currentIndex % 2 === 0;
  const evenIndex = currentIsEven ? currentIndex : nextIndex;
  const oddIndex = currentIsEven ? nextIndex : currentIndex;
  return {
    currentIndex,
    evenIndex,
    oddIndex,
    evenOpacity: currentIsEven ? 1 - fade : fade,
    oddOpacity: currentIsEven ? fade : 1 - fade,
    evenLocal: localFor(evenIndex),
    oddLocal: localFor(oddIndex),
  };
}
