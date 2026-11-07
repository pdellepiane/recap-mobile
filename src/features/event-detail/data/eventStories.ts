/** WhatsApp-style stories from GET /api/events/:id/media (photo rows). */

export type EventStorySlide = {
  id: string;
  imageUrl: string;
};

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
