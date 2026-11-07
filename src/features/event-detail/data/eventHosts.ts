import type { EventHostInviteData } from '@/src/core/api/types';
import type { Event, EventHost } from '@/src/domain/entities';

const HOST_INVITE_EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type EventHostManageRole = 'admin' | 'host' | 'pending';

export type EventHostManageRow = {
  /** User id when known (UI / matching). */
  id: string;
  /**
   * Hosts-row id for DELETE /hosts/:hostId (confirmed).
   * From API `hosts[].id` / invite `host.id` — not `user_id`.
   */
  removeId: string;
  name: string;
  /** Required to cancel pending invites via DELETE /hosts/invitations?email=. */
  email?: string;
  avatarUrl?: string;
  role: EventHostManageRole;
};

export function isHostInviteEmail(value: string): boolean {
  return HOST_INVITE_EMAIL_RE.test(value.trim());
}

export type InvitedEventHost = {
  /** `added` joins now; `pending` waits until that email creates an account. */
  outcome: 'added' | 'pending';
  host: EventHost;
};

function positiveHostId(value: number | undefined): string | null {
  if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
    return String(Math.trunc(value));
  }
  return null;
}

/** Maps POST /api/events/:id/hosts `data` into a host row. */
export function mapInvitedEventHost(
  data: EventHostInviteData | null | undefined,
): InvitedEventHost | null {
  const email = (data?.host?.email?.trim() || data?.email?.trim() || '').toLowerCase();
  const name = data?.host?.name?.trim() || email;
  const removeId = positiveHostId(data?.host?.id);
  const userId = positiveHostId(data?.host?.user_id);
  const id = userId ?? removeId ?? email;
  if (!id || !name) {
    return null;
  }
  const outcome = data?.status?.trim().toLowerCase() === 'pending' ? 'pending' : 'added';
  return {
    outcome,
    host: {
      id,
      ...(removeId ? { removeId } : {}),
      name,
      ...(email ? { email } : {}),
      ...(outcome === 'pending' ? { status: 'pending' as const } : {}),
    },
  };
}

/** Inserts or updates a host returned by the invite call. Repeating an invite stays idempotent. */
export function eventWithInvitedHost(event: Event, invited: EventHost): Event {
  const email = invited.email?.trim().toLowerCase() ?? '';
  const hosts = [...(event.hosts ?? [])];
  const index = hosts.findIndex((host) => {
    if (host.id === invited.id) {
      return true;
    }
    return email.length > 0 && host.email?.trim().toLowerCase() === email;
  });
  if (index >= 0) {
    const previous = hosts[index];
    const next: EventHost = {
      ...previous,
      id: invited.id,
      ...(invited.removeId ? { removeId: invited.removeId } : {}),
      name: invited.name,
      ...(invited.email ? { email: invited.email } : {}),
      ...(previous?.avatarUrl ? { avatarUrl: previous.avatarUrl } : {}),
    };
    if (invited.status === 'pending') {
      next.status = 'pending';
    } else {
      delete next.status;
    }
    hosts[index] = next;
  } else {
    hosts.push(invited);
  }
  return { ...event, hosts };
}

function invitationEmail(item: unknown): string | null {
  if (typeof item === 'string') {
    const email = item.trim().toLowerCase();
    return email.length > 0 ? email : null;
  }
  if (!item || typeof item !== 'object') {
    return null;
  }
  const record = item as { email?: unknown; host?: { email?: unknown } };
  const raw =
    typeof record.email === 'string'
      ? record.email
      : typeof record.host?.email === 'string'
        ? record.host.email
        : '';
  const email = raw.trim().toLowerCase();
  return email.length > 0 ? email : null;
}

/** Removes a co-host by hosts-row id (`removeId`), user id, and/or invite email. */
export function eventAfterHostRemoved(
  event: Event,
  removeId: string,
  email?: string,
): Event {
  const id = removeId.trim();
  const emailNorm = email?.trim().toLowerCase() ?? '';
  if (!id && !emailNorm) {
    return event;
  }
  return {
    ...event,
    hosts: (event.hosts ?? []).filter((host) => {
      if (emailNorm && host.email?.trim().toLowerCase() === emailNorm) {
        return false;
      }
      if (!id) {
        return true;
      }
      const hostRemoveId = host.removeId?.trim() || host.id.trim();
      return hostRemoveId !== id && host.id.trim() !== id;
    }),
  };
}

/**
 * Drops pending invites that are not in the DELETE /hosts/invitations payload.
 * An empty list means none remain.
 */
export function eventAfterHostInvitationsCancelled(event: Event, remaining: unknown): Event {
  const items = Array.isArray(remaining) ? remaining : [];
  const keep = new Set(
    items.map(invitationEmail).filter((email): email is string => email != null),
  );
  return {
    ...event,
    hosts: (event.hosts ?? []).filter((host) => {
      if (host.status !== 'pending') {
        return true;
      }
      const email = host.email?.trim().toLowerCase() ?? '';
      return email.length > 0 && keep.has(email);
    }),
  };
}

function hostRole(host: EventHost, ownerUserId: string): EventHostManageRole {
  if (ownerUserId && host.id.trim() === ownerUserId) {
    return 'admin';
  }
  return host.status === 'pending' ? 'pending' : 'host';
}

/** Admin first, then other hosts in payload order. */
export function eventHostManageRows(
  event: Event | null,
  currentUser?: { id: string; avatarUrl?: string } | null,
): EventHostManageRow[] {
  const ownerUserId = event?.ownerUserId?.trim() ?? '';
  const userId = currentUser?.id?.trim() ?? '';
  const admin: EventHostManageRow[] = [];
  const others: EventHostManageRow[] = [];
  for (const host of event?.hosts ?? []) {
    const id = host.id.trim();
    const name = host.name.trim() || host.email?.trim() || '';
    if (!id || !name) {
      continue;
    }
    const isMe = userId.length > 0 && id === userId;
    const avatarUrl = isMe ? currentUser?.avatarUrl?.trim() || host.avatarUrl : host.avatarUrl;
    const removeId = host.removeId?.trim() || id;
    const email = host.email?.trim().toLowerCase() ?? '';
    const row: EventHostManageRow = {
      id,
      removeId,
      name,
      ...(email ? { email } : {}),
      ...(avatarUrl ? { avatarUrl } : {}),
      role: hostRole(host, ownerUserId),
    };
    if (row.role === 'admin') {
      admin.push(row);
    } else {
      others.push(row);
    }
  }
  return [...admin, ...others];
}
