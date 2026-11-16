export type PendingEventAlbumPhoto = {
  uri: string;
  width?: number;
  height?: number;
};

const pendingByEventId = new Map<string, PendingEventAlbumPhoto>();

export function setPendingEventAlbumPhoto(eventId: string, photo: PendingEventAlbumPhoto) {
  pendingByEventId.set(eventId, photo);
}

export function takePendingEventAlbumPhoto(eventId: string): PendingEventAlbumPhoto | null {
  const photo = pendingByEventId.get(eventId) ?? null;
  pendingByEventId.delete(eventId);
  return photo;
}

const refreshEventIds = new Set<string>();

/** After a multi-file upload: the album tab should open and refetch when the detail screen refocuses. */
export function markEventAlbumNeedsRefresh(eventId: string) {
  refreshEventIds.add(eventId);
}

export function takeEventAlbumNeedsRefresh(eventId: string): boolean {
  return refreshEventIds.delete(eventId);
}
