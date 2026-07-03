import { useEventDetailAlbumFaceSearchActive } from '../components/detail/EventDetailAlbumFaceSearchContext';
import { useEventDetailLiveReactionPress } from '../components/detail/EventDetailLiveReactionContext';
import { useEventDetailAlbumScrollLoadMore } from './useEventDetailAlbumScrollLoadMore';
import { isOrganizerAnSomeDayBeforeStart } from '@/src/features/event-detail/data/eventDetailDerived';
import { EventDetailTab } from '@/src/navigation/eventDetailTabs';
import { useMemo } from 'react';

type Params = {
  activeTab: EventDetailTab;
  albumHasMore: boolean;
  isLoadingMoreAlbum: boolean;
  onAlbumLoadMore?: () => void;
  onRefresh?: () => void;
  refreshing: boolean;
  scrollBottomPadding: number;
  eventDateIso: string;
  isOrganizer: boolean;
};

export function useEventDetailScrollBody({
  activeTab,
  albumHasMore,
  isLoadingMoreAlbum,
  onAlbumLoadMore,
  onRefresh,
  refreshing,
  scrollBottomPadding,
  eventDateIso,
  isOrganizer,
}: Params) {
  const isAlbumFaceSearchActive = useEventDetailAlbumFaceSearchActive();
  const onReactionPress = useEventDetailLiveReactionPress();
  const handleScroll = useEventDetailAlbumScrollLoadMore({
    activeTab,
    albumHasMore: albumHasMore && !isAlbumFaceSearchActive,
    isLoadingMoreAlbum,
    onAlbumLoadMore,
  });
  const refreshControlProps = useMemo(
    () => (onRefresh ? { refreshing, onRefresh } : undefined),
    [onRefresh, refreshing],
  );
  const bottomSpacerStyle = useMemo(() => ({ height: scrollBottomPadding }), [scrollBottomPadding]);
  const isOrganizerAnSomeDayBeforeStartFlag = useMemo(
    () => isOrganizerAnSomeDayBeforeStart(eventDateIso, isOrganizer, new Date()),
    [eventDateIso, isOrganizer],
  );

  return {
    onReactionPress,
    handleScroll,
    refreshControlProps,
    bottomSpacerStyle,
    isOrganizerAnSomeDayBeforeStartFlag,
  };
}
