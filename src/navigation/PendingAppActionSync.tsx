import { usePendingAppActionNavigation } from '@/src/navigation/usePendingAppActionNavigation';

/**
 * Single consumer of the pending push / AppsFlyer / custom-scheme action queue.
 * Mount once under {@link AuthProvider} — not from each feature sync.
 */
export function PendingAppActionSync() {
  usePendingAppActionNavigation();
  return null;
}
