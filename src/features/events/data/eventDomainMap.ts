/**
 * Maps API event payloads (home lists + GET /api/events/:id) to domain {@link Event}.
 */
import { buildEventInviteShareUrl } from './buildEventInviteShareUrl';
import { normalizeEventApiDateTime } from './eventDateTime';
import { resolveApiAssetUrl } from '@/src/core/api/resolveApiAssetUrl';
import type { EventDetailData, HomeEventGuestItem, HomeEventItem } from '@/src/core/api/types';
import type { Event, EventHost } from '@/src/domain/entities';
import {
  isValidInvitationCode,
  normalizeInvitationCode,
} from '@/src/features/home/data/invitationCode';

const SHARE_EVENT_BASE = 'https://recap.sinenvolturas.com/event';

function shareUrlFromIdentity(id: string, slug?: string | null): string {
  const s = slug?.trim();
  if (s) {
    return `${SHARE_EVENT_BASE}/${s}`;
  }
  return `${SHARE_EVENT_BASE}/${id}`;
}

function hostAvatarUrl(raw: string | null | undefined): string | undefined {
  const value = raw?.trim() ?? '';
  if (!value) {
    return undefined;
  }
  const url = resolveApiAssetUrl(value);
  return url.length > 0 ? url : undefined;
}

function hostStatusFromApi(host: {
  status?: string | null;
  confirmed?: boolean | number;
  has_responded?: number;
}): 'pending' | 'confirmed' {
  const raw = host.status?.trim().toLowerCase() ?? '';
  if (raw === 'pending' || raw === 'invited' || raw === 'unconfirmed') {
    return 'pending';
  }
  if (host.has_responded === 0 || host.confirmed === 0 || host.confirmed === false) {
    return 'pending';
  }
  return 'confirmed';
}

function mapHostFromApi(host: {
  id?: number | string;
  user_id?: number;
  name?: string;
  email?: string;
  avatar?: string | null;
  status?: string | null;
  confirmed?: boolean | number;
  has_responded?: number;
}): EventHost {
  const avatarUrl = hostAvatarUrl(host.avatar);
  const email = host.email?.trim() ?? '';
  const name = host.name?.trim() || email;
  const status = hostStatusFromApi(host);
  const removeId =
    host.id != null && String(host.id).trim().length > 0 ? String(host.id).trim() : undefined;
  const userId =
    host.user_id != null && Number.isFinite(host.user_id) ? String(host.user_id) : undefined;
  return {
    // Organizer gates match on user id; fall back to hosts row id when user_id is absent.
    id: userId ?? removeId ?? '',
    ...(removeId ? { removeId } : {}),
    name,
    ...(email ? { email } : {}),
    ...(avatarUrl ? { avatarUrl } : {}),
    ...(status === 'pending' ? { status } : {}),
  };
}

function locationFromParts(
  locationRaw: string | null | undefined,
  cityRaw: string | null | undefined,
): string {
  const locationParts = [locationRaw?.trim(), cityRaw?.trim()].filter((p): p is string =>
    Boolean(p && p.length > 0),
  );
  return locationParts.length > 0 ? locationParts.join(', ') : (cityRaw?.trim() ?? '');
}

function safeGuestPayload(data: EventDetailData): {
  going: HomeEventGuestItem[];
  notGoing: HomeEventGuestItem[];
} {
  const g = data.guests;
  if (!g || typeof g !== 'object') {
    return {
      going: [] as HomeEventGuestItem[],
      notGoing: [] as HomeEventGuestItem[],
    };
  }
  const goingRaw = Array.isArray(g.going) ? g.going : [];
  const goingGuests = goingRaw.filter((row): row is HomeEventGuestItem => row != null);
  const notGoingRaw = Array.isArray(g.not_going) ? g.not_going : [];
  const notGoingGuests = notGoingRaw.filter((row): row is HomeEventGuestItem => row != null);
  return { going: goingGuests, notGoing: notGoingGuests };
}

/** Maps GET /api/home/* event rows to the domain {@link Event} used on home and detail. */
export function mapHomeEventApiItemToDomain(remote: HomeEventItem): Event {
  const venue = remote.location?.trim() ?? '';
  const city = remote.city?.trim() ?? '';
  const location = locationFromParts(remote.location, remote.city);
  const guests = Array.isArray(remote.guests) ? remote.guests : [];
  const cover = typeof remote.cover === 'string' ? remote.cover.trim() : '';
  const hosts = (Array.isArray(remote.hosts) ? remote.hosts : [])
    .map(mapHostFromApi)
    .filter((host) => host.id.length > 0 && host.name.length > 0);
  const hasHostUserIds =
    Array.isArray(remote.hosts) && remote.hosts.some((host) => host.user_id != null);

  const eventGuests = guests
    .map((g) => ({
      id: String(g.id),
      name: g.name?.trim() ?? '',
      rsvp: g.will_attend !== 0 ? ('going' as const) : ('not_going' as const),
    }))
    .filter((g) => g.name.length > 0);

  const id = String(remote.id);
  return {
    id,
    title: remote.name,
    date: normalizeEventApiDateTime(remote.datetime),
    ...(remote.with_time != null ? { withTime: Boolean(remote.with_time) } : {}),
    location,
    ...(city.length > 0 ? { city } : {}),
    ...(venue.length > 0 ? { venue } : {}),
    shareUrl: shareUrlFromIdentity(id, remote.slug),
    ...(cover.length > 0 ? { coverImageUrl: cover } : {}),
    ...(hasHostUserIds ? { organizerUserIdsResolved: true } : {}),
    ...(hosts.length > 0 ? { hosts } : {}),
    ...(eventGuests.length > 0 ? { guests: eventGuests } : {}),
  };
}

/** Maps GET /api/events/:id `data` into the shared {@link Event} model. */
export function mapEventDetailDataToDomain(data: EventDetailData): Event {
  const venue = data.location?.trim() ?? '';
  const city = data.city?.trim() ?? '';
  const location = locationFromParts(data.location, data.city);
  const { going: goingGuests, notGoing: notGoingGuests } = safeGuestPayload(data);

  const cover = data.cover?.trim();
  const eventGuests = [
    ...goingGuests.map((g) => ({
      id: String(g.id),
      name: g.name?.trim() || '',
      rsvp: 'going' as const,
    })),
    ...notGoingGuests.map((g) => ({
      id: String(g.id),
      name: g.name?.trim() || '',
      rsvp: 'not_going' as const,
    })),
  ].filter((guest) => guest.name.length > 0);

  const hosts =
    Array.isArray(data.hosts) && data.hosts.length > 0
      ? data.hosts
          .map((host) => mapHostFromApi(host ?? {}))
          .filter((host) => host.id.length > 0 && host.name.length > 0)
      : [];
  const hasHostUserIds =
    Array.isArray(data.hosts) && data.hosts.some((host) => host?.user_id != null);

  const id = String(data.id);
  const showGuestList =
    typeof data.show_guest_list === 'boolean'
      ? data.show_guest_list
      : data.is_visible != null
        ? Boolean(data.is_visible)
        : undefined;
  const isPublic = data.is_public != null ? Boolean(data.is_public) : undefined;
  const invitationCodeRaw = data.invitation_code?.trim() ?? 'JOHN12';
  const invitationCode = invitationCodeRaw ? normalizeInvitationCode(invitationCodeRaw) : undefined;
  const hasInvitationCode = Boolean(invitationCode && isValidInvitationCode(invitationCode));
  return {
    id,
    title: data.name,
    date: normalizeEventApiDateTime(data.datetime),
    ...(data.with_time != null ? { withTime: Boolean(data.with_time) } : {}),
    location,
    ...(city.length > 0 ? { city } : {}),
    ...(venue.length > 0 ? { venue } : {}),
    shareUrl: hasInvitationCode
      ? buildEventInviteShareUrl(invitationCode!)
      : shareUrlFromIdentity(id, data.slug),
    ...(data.user_id != null ? { ownerUserId: String(data.user_id) } : {}),
    organizerUserIdsResolved: hasHostUserIds || data.user_id != null,
    ...(cover ? { coverImageUrl: cover } : {}),
    // Always set when the API sent `hosts` (including []) so merges do not keep stale co-hosts.
    ...(Array.isArray(data.hosts) ? { hosts } : {}),
    ...(eventGuests.length > 0 ? { guests: eventGuests } : {}),
    ...(typeof data.guests?.going_count === 'number' ? { goingCount: data.guests.going_count } : {}),
    ...(showGuestList !== undefined ? { showGuestList } : {}),
    ...(isPublic !== undefined ? { isPublic } : {}),
    ...(hasInvitationCode ? { invitationCode } : {}),
    ...(data.plan
      ? {
          hasFacialRecognition: data.plan.has_facial_recognition === true,
          hasRecap: data.plan.has_recap === true,
        }
      : {}),
  };
}
