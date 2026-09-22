/** Recap viewer groups from GET /api/events/:id/recap. At most four stories. */
import type { RankingRow } from './eventRanking';

export const RECAP_GROUP_KEYS = ['gallery', 'topPhotos', 'challenges', 'ranking'] as const;

export type RecapGroupKey = (typeof RECAP_GROUP_KEYS)[number];

export type RecapSettings = Record<RecapGroupKey, boolean>;

export type RecapPhoto = {
  id: string;
  imageUrl: string;
  likes: number;
};

export const RECAP_GALLERY_PHOTO_MS = 3400;
export const RECAP_GALLERY_CROSSFADE_START = 0.74;
export const RECAP_CARD_MS = 5500;

export type RecapGalleryBeat = {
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

export type RecapChallengesSlide = {
  id: string;
  group: 'challenges';
  kind: 'challenges';
  challenges: RecapChallenge[];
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
  if (slide.kind === 'gallery' || slide.kind === 'topPhotos') {
    return Math.max(RECAP_GALLERY_PHOTO_MS, slide.photos.length * RECAP_GALLERY_PHOTO_MS);
  }
  if (slide.kind === 'challenges') {
    return Math.max(RECAP_CARD_MS, slide.challenges.length * RECAP_CARD_MS);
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
    return slide.challenges.length;
  }
  return slide.rankings.length > 0 ? 1 : 0;
}

/** Progress where this beat is fully on screen, before the gallery crossfade. */
export function recapStoryFrameProgress(index: number, count: number): number {
  if (count <= 1) {
    return 0;
  }
  return (index + 0.35) / count;
}

/** How long that beat stays up in the story, in milliseconds. */
export function recapStoryFrameHoldMs(slide: RecapSlide): number {
  if (slide.kind === 'gallery' || slide.kind === 'topPhotos') {
    return RECAP_GALLERY_PHOTO_MS;
  }
  return RECAP_CARD_MS;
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

/** Dual-buffer beat for the gallery montage (even/odd layers + Ken Burns local). */
export function recapGalleryBeat(progress: number, count: number): RecapGalleryBeat {
  const n = Math.max(1, count);
  const clamped = Math.min(1, Math.max(0, progress));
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
  const fade = rawFade * rawFade * (3 - 2 * rawFade);
  const currentIsEven = currentIndex % 2 === 0;
  const evenIndex = currentIsEven ? currentIndex : nextIndex;
  const oddIndex = currentIsEven ? nextIndex : currentIndex;
  return {
    evenIndex,
    oddIndex,
    evenOpacity: currentIsEven ? 1 - fade : fade,
    oddOpacity: currentIsEven ? fade : 1 - fade,
    evenLocal: photoLocal(clamped, n, evenIndex),
    oddLocal: photoLocal(clamped, n, oddIndex),
  };
}
