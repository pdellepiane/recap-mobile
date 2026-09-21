import { queryClient } from '@/src/core/query/queryClient';
import { clearCachedEventRecap } from '@/src/features/events/data/eventRecapCache';

const homeFeedQueryKey = ['homeFeed'] as const;

function isEventAlbumQuery(queryKey: readonly unknown[]): boolean {
  return queryKey[0] === 'event' && (queryKey[2] === 'album' || queryKey[2] === 'albumPhoto');
}

/**
 * Reloads album / recap / home after App Clip uploads are merged (or the app returns from the Clip).
 */
export function refreshAfterClipMerge(eventIds: readonly number[]): void {
  const uniqueIds = [...new Set(eventIds.map((id) => String(id).trim()).filter(Boolean))];
  uniqueIds.forEach((eventId) => {
    clearCachedEventRecap(eventId);
  });
  void queryClient.invalidateQueries({ queryKey: homeFeedQueryKey });
  void queryClient.invalidateQueries({
    predicate: (query) => isEventAlbumQuery(query.queryKey),
  });
}
