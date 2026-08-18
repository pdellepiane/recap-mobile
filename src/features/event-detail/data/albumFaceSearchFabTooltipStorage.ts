import * as SecureStore from 'expo-secure-store';

const STORE_KEY = 'recap_album_face_search_fab_tooltip_seen_v1';

/** Whether the album face-search FAB tooltip has already been shown once on this device. */
export async function hasSeenAlbumFaceSearchFabTooltip(): Promise<boolean> {
  try {
    const raw = await SecureStore.getItemAsync(STORE_KEY);
    return raw === '1';
  } catch {
    return false;
  }
}

/** Persist that the user has seen the face-search FAB tooltip (never show again). */
export async function markAlbumFaceSearchFabTooltipSeen(): Promise<void> {
  try {
    await SecureStore.setItemAsync(STORE_KEY, '1');
  } catch {
    // Best-effort: tooltip may show again next launch if write fails.
  }
}
