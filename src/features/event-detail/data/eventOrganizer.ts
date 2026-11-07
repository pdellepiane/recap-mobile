import type { Event } from '@/src/domain/entities';

export type EventOrganizerStatus = 'organizer' | 'guest' | 'unknown';

/**
 * Source of truth for organizer UI gates.
 *
 * Prefer per-event data over the Home feed cache:
 * - `ownerUserId` (`user_id`) is the creator. An import can list other hosts and still
 *   belong to the signed-in user, so a matching owner stays an organizer.
 * - `hosts[].id` covers additional anfitriones. Mappers set this from host `user_id`.
 */
export function getEventOrganizerStatus(
  event: Event | null | undefined,
  userId: string | undefined,
): EventOrganizerStatus {
  const normalizedUserId = userId?.trim();
  if (!event || !normalizedUserId) {
    return 'unknown';
  }

  if (event.ownerUserId?.trim() === normalizedUserId) {
    return 'organizer';
  }

  const hosts = event.hosts ?? [];
  if (event.organizerUserIdsResolved === true && hosts.length > 0) {
    return hosts.some((host) => host.id.trim() === normalizedUserId) ? 'organizer' : 'guest';
  }

  if (event.ownerUserId?.trim()) {
    return 'guest';
  }

  return 'unknown';
}

/** Creator (`user_id`). Falls back to organizer when the API omitted `ownerUserId`. */
export function isEventOwner(
  event: Event | null | undefined,
  userId: string | undefined,
): boolean {
  const normalizedUserId = userId?.trim();
  if (!event || !normalizedUserId) {
    return false;
  }
  const ownerId = event.ownerUserId?.trim();
  if (ownerId) {
    return ownerId === normalizedUserId;
  }
  return getEventOrganizerStatus(event, normalizedUserId) === 'organizer';
}
