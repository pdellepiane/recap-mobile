import type { AlbumPhoto } from '../../../data/eventAlbum';
import { useEventDetailAlbumTab } from '../../hooks/useEventDetailAlbumTab';
import { EventDetailAlbumHeader } from './EventDetailAlbumHeader';
import { EventDetailAlbumModeSegment, type AlbumMode } from './EventDetailAlbumModeSegment';
import { EventDetailAlbumPeople } from './EventDetailAlbumPeople';
import { EventDetailAlbumPhotos } from './EventDetailAlbumPhotos';
import { useTranslation } from '@/src/i18n';
import { memo, useState } from 'react';
import { View } from 'react-native';

type Props = {
  eventId: string;
  photos: AlbumPhoto[];
  arePhotosLoaded?: boolean;
  isLoadingMore?: boolean;
  isOrganizer?: boolean;
  onAlbumPhotoLike?: (photoId: string) => void;
  onAlbumPhotoPress?: (photoId: string) => void;
  onAlbumPhotosExport?: () => void;
};

export const EventDetailAlbumTab = memo(function EventDetailAlbumTab({
  eventId,
  photos,
  arePhotosLoaded = false,
  isLoadingMore = false,
  isOrganizer = false,
  onAlbumPhotoLike,
  onAlbumPhotoPress,
  onAlbumPhotosExport,
}: Props) {
  const { t } = useTranslation();
  const [mode, setMode] = useState<AlbumMode>('photos');
  const {
    contentW,
    colW,
    heroStackLayout,
    layoutBlocks,
    showInitialLoading,
    showHostEmpty,
    isFaceSearchActive,
    isFaceSearchLoading,
    onClearFaceSearch,
    onPhotoLike,
    isLoadingMore: isLoadingMoreAlbum,
  } = useEventDetailAlbumTab({
    eventId,
    photos,
    arePhotosLoaded,
    isLoadingMore,
    onAlbumPhotoLike,
  });

  const showExport = Boolean(isOrganizer && onAlbumPhotosExport && photos.length > 0);

  return (
    <View>
      <EventDetailAlbumHeader showExport={showExport} onAlbumPhotosExport={onAlbumPhotosExport} />

      <EventDetailAlbumModeSegment
        value={mode}
        photosLabel={t('eventDetail.albumPhotosSegment')}
        peopleLabel={t('eventDetail.albumPeopleSegment')}
        peopleBadge={t('eventDetail.albumPeopleNew')}
        onChange={setMode}
      />

      {mode === 'people' ? (
        <EventDetailAlbumPeople
          eventId={eventId}
          contentW={contentW}
          isOrganizer={isOrganizer}
          onAlbumPhotoPress={onAlbumPhotoPress}
          onAlbumPhotoLike={onPhotoLike}
        />
      ) : (
        <EventDetailAlbumPhotos
          contentW={contentW}
          colW={colW}
          heroStackLayout={heroStackLayout}
          layoutBlocks={layoutBlocks}
          showInitialLoading={showInitialLoading}
          showHostEmpty={showHostEmpty}
          isFaceSearchActive={isFaceSearchActive}
          isFaceSearchLoading={isFaceSearchLoading}
          isLoadingMore={isLoadingMoreAlbum}
          onClearFaceSearch={onClearFaceSearch}
          onAlbumPhotoLike={onPhotoLike}
          onAlbumPhotoPress={onAlbumPhotoPress}
        />
      )}
    </View>
  );
});
