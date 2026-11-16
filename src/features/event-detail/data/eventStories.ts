/** WhatsApp-style stories from GET /api/events/:id/media (photo and video rows). */

export type EventStorySlide = {
  id: string;
  /** Photo URL, or the video thumbnail (may be empty while the server builds it). */
  imageUrl: string;
  /** Set for video slides. */
  videoUrl?: string;
  /** Video length in ms when the API reports it. */
  durationMs?: number;
};

/** Photos keep the default beat; videos play for their length (bounded). */
export const EVENT_STORY_PHOTO_MS = 5500;
export const EVENT_STORY_VIDEO_MIN_MS = 3000;
export const EVENT_STORY_VIDEO_MAX_MS = 60_000;
/** Used when a video row has no `duration_seconds`. */
export const EVENT_STORY_VIDEO_FALLBACK_MS = 15_000;

export function eventStorySlideDurationMs(slide: EventStorySlide | undefined): number {
  if (!slide?.videoUrl) {
    return EVENT_STORY_PHOTO_MS;
  }
  const ms =
    slide.durationMs && slide.durationMs > 0 ? slide.durationMs : EVENT_STORY_VIDEO_FALLBACK_MS;
  return Math.min(EVENT_STORY_VIDEO_MAX_MS, Math.max(EVENT_STORY_VIDEO_MIN_MS, ms));
}

export type EventStoriesBundle = {
  authorName: string;
  authorAvatarUrl: string;
  slides: EventStorySlide[];
};

/** Keeps photos already on screen in place and appends ones that just arrived. */
export function mergeEventStorySlides(
  current: EventStorySlide[],
  incoming: EventStorySlide[],
): EventStorySlide[] {
  if (incoming.length === 0) {
    return current;
  }
  if (current.length === 0) {
    return incoming;
  }
  const seen = new Set(current.map((slide) => slide.id));
  const added = incoming.filter((slide) => !seen.has(slide.id));
  if (added.length === 0) {
    return current;
  }
  return [...current, ...added];
}

export function buildEventStoriesBundle(
  slides: EventStorySlide[],
  author: { name: string; avatarUrl?: string },
): EventStoriesBundle | null {
  if (slides.length === 0) {
    return null;
  }
  return {
    authorName: author.name,
    authorAvatarUrl: author.avatarUrl ?? '',
    slides,
  };
}
