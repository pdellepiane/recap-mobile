import type { AlbumPhoto } from '../../data/eventAlbum';
import {
  buildAlbumLayoutBlocks,
  computeHeroStackLayout,
  EVENT_ALBUM_COL_GAP,
  EVENT_ALBUM_SCROLL_PADDING_X,
} from '../../data/eventAlbumLayout';
import {
  useEventDetailAlbumFaceSearchActiveSetter,
  useEventDetailAlbumFaceSearchOverlaySetter,
} from '../components/detail/EventDetailAlbumFaceSearchContext';
import { useEventDetailRoute } from '../context/EventDetailRouteContext';
import { useEventDetailAlbumFaceSearch } from './useEventDetailAlbumFaceSearch';
import { useAuth } from '@/src/features/auth/presentation/context/AuthContext';
import { useTranslation } from '@/src/i18n';
import { useEffect, useMemo } from 'react';
import { useWindowDimensions } from 'react-native';

type Params = {
  eventId: string;
  photos: AlbumPhoto[];
  arePhotosLoaded: boolean;
  isLoadingMore: boolean;
  onAlbumPhotoLike?: (photoId: string) => void;
};

export function useEventDetailAlbumTab({
  eventId,
  photos,
  arePhotosLoaded,
  isLoadingMore,
  onAlbumPhotoLike,
}: Params) {
  const { t } = useTranslation();
  const { session } = useAuth();
  const { event } = useEventDetailRoute();
  const faceSearchEnabled = event?.hasFacialRecognition === true;
  const avatarUrl = session?.user.avatarUrl;
  const { width: winW } = useWindowDimensions();
  const setFaceSearchActive = useEventDetailAlbumFaceSearchActiveSetter();
  const setOverlay = useEventDetailAlbumFaceSearchOverlaySetter();

  const {
    isUploadSheetOpen,
    isSearching,
    isFaceSearchActive,
    displayPhotos,
    onFaceSearchFabPress,
    onUploadSheetClose,
    onGoToProfile,
    onClearFaceSearch,
    onFaceSearchPhotoLike,
  } = useEventDetailAlbumFaceSearch({ eventId, avatarUrl, t });

  useEffect(() => {
    setFaceSearchActive?.(isFaceSearchActive);
    return () => setFaceSearchActive?.(false);
  }, [isFaceSearchActive, setFaceSearchActive]);

  useEffect(() => {
    if (!faceSearchEnabled) {
      setOverlay?.(null);
      return undefined;
    }
    setOverlay?.({
      isFabVisible: true,
      onFabPress: onFaceSearchFabPress,
      isUploadSheetOpen,
      onUploadSheetClose,
      onGoToProfile,
    });
    return () => setOverlay?.(null);
  }, [
    faceSearchEnabled,
    isUploadSheetOpen,
    onFaceSearchFabPress,
    onGoToProfile,
    onUploadSheetClose,
    setOverlay,
  ]);

  const gridPhotos = useMemo(
    () => (isFaceSearchActive ? (displayPhotos ?? []) : photos),
    [displayPhotos, isFaceSearchActive, photos],
  );

  const onPhotoLike = useMemo(
    () => (isFaceSearchActive ? onFaceSearchPhotoLike : onAlbumPhotoLike),
    [isFaceSearchActive, onAlbumPhotoLike, onFaceSearchPhotoLike],
  );

  const contentW = useMemo(() => winW - EVENT_ALBUM_SCROLL_PADDING_X * 2, [winW]);
  const colW = useMemo(() => (contentW - EVENT_ALBUM_COL_GAP) / 2, [contentW]);
  const heroStackLayout = useMemo(() => computeHeroStackLayout(colW), [colW]);
  const layoutBlocks = useMemo(() => buildAlbumLayoutBlocks(gridPhotos), [gridPhotos]);
  const showInitialLoading = !isSearching && !arePhotosLoaded && gridPhotos.length === 0;
  const showHostEmpty = !isSearching && arePhotosLoaded && gridPhotos.length === 0;

  return {
    contentW,
    colW,
    heroStackLayout,
    layoutBlocks,
    showInitialLoading,
    showHostEmpty,
    isFaceSearchActive,
    isFaceSearchLoading: isSearching,
    onClearFaceSearch,
    onPhotoLike,
    isLoadingMore,
  };
}
