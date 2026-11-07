import catalogJson from './mockLists.json';
import type {
  EventChallengeApiItem,
  EventCreatePostBody,
  EventDetailData,
  EventUpdatePatchBody,
  EventMediaApiItem,
  EventRankingApiItem,
  EventRecapApiData,
  HomeBannerItem,
  HomeEventItem,
} from '@/src/core/api/types';
import type { Event as DomainEvent } from '@/src/domain/entities';
import type { EventStorySlide } from '@/src/features/event-detail/data/eventStories';
import { normalizeEventApiDateTime } from '@/src/features/events/data/eventDateTime';
import { mapEventDetailDataToDomain, mapHomeEventApiItemToDomain } from '@/src/features/events/data/eventDomainMap';
import { mapEventMediaApiToAlbumPhotos, mapEventMediaApiToStorySlides } from '@/src/features/events/data/eventMediaMap';

const MEDIA_PAGE_SIZE = 12;

type MockEventBundle = {
  detail: EventDetailData;
  challenges: EventChallengeApiItem[];
  media: EventMediaApiItem[];
  ranking: EventRankingApiItem[];
  recap: EventRecapApiData;
};

type MockListsCatalog = {
  hostEvents: HomeEventItem[];
  guestEvents: HomeEventItem[];
  banners: HomeBannerItem[];
  events: Record<string, MockEventBundle>;
};

const catalog = catalogJson as MockListsCatalog;

function bundle(eventId: string): MockEventBundle | null {
  return catalog.events[eventId] ?? null;
}

export function getMockHostEvents(): DomainEvent[] {
  return catalog.hostEvents.map(mapHomeEventApiItemToDomain);
}

export function getMockGuestEvents(): DomainEvent[] {
  return catalog.guestEvents.map(mapHomeEventApiItemToDomain);
}

export function getMockHomeBanners(): HomeBannerItem[] {
  return catalog.banners;
}

export function getMockEventDetail(eventId: string): DomainEvent | null {
  const detail = bundle(eventId)?.detail;
  return detail ? mapEventDetailDataToDomain(detail) : null;
}

export function getMockEventMedia(eventId: string, page = 1) {
  const media = bundle(eventId)?.media ?? [];
  const currentPage = page > 0 ? page : 1;
  const start = (currentPage - 1) * MEDIA_PAGE_SIZE;
  const slice = media.slice(start, start + MEDIA_PAGE_SIZE);
  return {
    items: mapEventMediaApiToAlbumPhotos(slice),
    hasMore: start + MEDIA_PAGE_SIZE < media.length,
    currentPage,
    total: media.length,
  };
}

export function getMockEventStorySlides(eventId: string): EventStorySlide[] {
  return mapEventMediaApiToStorySlides(bundle(eventId)?.media ?? []);
}

export function getMockEventChallenges(eventId: string): EventChallengeApiItem[] {
  return bundle(eventId)?.challenges ?? [];
}

export function getMockEventChallengesPending(eventId: string): boolean {
  return getMockEventChallenges(eventId).some(
    (item) => item.is_active !== false && item.current_guest_answer == null,
  );
}

export function getMockEventRanking(eventId: string): EventRankingApiItem[] | null {
  const ranking = bundle(eventId)?.ranking;
  return ranking ?? null;
}

export function getMockEventRecap(eventId: string): EventRecapApiData | null {
  return bundle(eventId)?.recap ?? null;
}

export function getMockUpdatedEvent(
  eventId: string,
  body: EventUpdatePatchBody,
): DomainEvent | null {
  const current = getMockEventDetail(eventId);
  if (!current) {
    return null;
  }
  const city = body.city?.trim() ?? current.city ?? '';
  const venue = current.venue?.trim() ?? '';
  const locationParts = [venue, city].filter((part) => part.length > 0);
  return {
    ...current,
    ...(body.name?.trim() ? { title: body.name.trim() } : {}),
    ...(body.datetime ? { date: normalizeEventApiDateTime(body.datetime) } : {}),
    ...(body.with_time !== undefined ? { withTime: body.with_time } : {}),
    ...(body.city?.trim()
      ? {
          city,
          location: locationParts.join(', ') || city,
        }
      : {}),
    ...(body.cover_image?.trim() ? { coverImageUrl: body.cover_image.trim() } : {}),
  };
}

export function getMockInvitedHost(
  eventId: string,
  email: string,
  name: string,
): DomainEvent | null {
  const current = getMockEventDetail(eventId);
  if (!current) {
    return null;
  }
  const normalized = email.toLowerCase();
  const hosts = [...(current.hosts ?? [])];
  const already = hosts.findIndex((host) => host.email?.toLowerCase() === normalized);
  const next = {
    id: already >= 0 ? hosts[already]?.id ?? normalized : `invite-${Date.now()}`,
    name: name.trim() || normalized,
    email: normalized,
    status: 'pending' as const,
  };
  if (already >= 0) {
    hosts[already] = { ...hosts[already], ...next };
  } else {
    hosts.push(next);
  }
  return { ...current, hosts };
}

export function getMockRemovedHost(eventId: string, hostId: string): DomainEvent | null {
  const current = getMockEventDetail(eventId);
  if (!current) {
    return null;
  }
  return {
    ...current,
    hosts: (current.hosts ?? []).filter(
      (host) => host.removeId !== hostId && host.id !== hostId,
    ),
  };
}

export function getMockCreatedEvent(body: EventCreatePostBody): DomainEvent {
  const id = `created-${Date.now()}`;
  const city = body.city?.trim() ?? '';
  return {
    id,
    title: body.name,
    date: normalizeEventApiDateTime(body.datetime),
    ...(body.with_time !== undefined ? { withTime: body.with_time } : {}),
    location: city,
    ...(city ? { city } : {}),
    shareUrl: `https://recap.sinenvolturas.com/event/${id}`,
    invitationCode: 'MOCK12',
    ownerUserId: '1',
    organizerUserIdsResolved: true,
  };
}

export function getMockEventIdForInvitationCode(code: string): string | null {
  const normalized = code.trim().toUpperCase();
  const match = Object.values(catalog.events).find(
    (item) => item.detail.invitation_code?.trim().toUpperCase() === normalized,
  );
  return match ? String(match.detail.id) : null;
}
