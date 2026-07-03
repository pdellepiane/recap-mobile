import type { AlbumPhoto } from '../../../data/eventAlbum';
import { albumLayoutBlockKey } from '../../../data/eventAlbumLayout';
import { useEventDetailAlbumTab } from '../../hooks/useEventDetailAlbumTab';
import { EventDetailAlbumFaceSearchFilterPill } from './EventDetailAlbumFaceSearchFilterPill';
import { EventDetailAlbumFaceSearchProgress } from './EventDetailAlbumFaceSearchProgress';
import { EventDetailAlbumLayoutBlock } from './EventDetailAlbumLayoutBlock';
import { useTranslation } from '@/src/i18n';
import { colors, Spinner } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

type Props = {
  eventId: string;
  photos: AlbumPhoto[];
  arePhotosLoaded?: boolean;
  isLoadingMore?: boolean;
  onAlbumPhotoLike?: (photoId: string) => void;
  onAlbumPhotoPress?: (photoId: string) => void;
};

export const EventDetailAlbumTab = memo(function EventDetailAlbumTab({
  eventId,
  photos,
  arePhotosLoaded = false,
  isLoadingMore = false,
  onAlbumPhotoLike,
  onAlbumPhotoPress,
}: Props) {
  const { t } = useTranslation();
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

  return (
    <View>
      <Text style={styles.sectionTitle}>{t('eventDetail.albumTitle')}</Text>

      {isFaceSearchActive ? (
        <EventDetailAlbumFaceSearchFilterPill onClear={onClearFaceSearch} />
      ) : null}

      {isFaceSearchLoading ? (
        <EventDetailAlbumFaceSearchProgress visible />
      ) : showInitialLoading ? (
        <View style={styles.loadingInitial}>
          <Spinner />
        </View>
      ) : showHostEmpty ? (
        <Text style={styles.empty}>{t('eventDetail.albumEmpty')}</Text>
      ) : (
        <>
          {layoutBlocks.map((block, index) => (
            <EventDetailAlbumLayoutBlock
              key={albumLayoutBlockKey(block)}
              block={block}
              contentW={contentW}
              colW={colW}
              heroStackLayout={heroStackLayout}
              isLastBlock={index === layoutBlocks.length - 1}
              onAlbumPhotoLike={onPhotoLike}
              onAlbumPhotoPress={onAlbumPhotoPress}
            />
          ))}
          {isLoadingMoreAlbum ? (
            <View style={styles.loadingMore}>
              <Spinner />
            </View>
          ) : null}
        </>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  sectionTitle: {
    color: colors.neutral.primary,
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 24,
    fontFamily: fontFamilies.signikaSemiBold,
    marginBottom: 16,
  },
  empty: {
    color: colors.neutral.secondary,
    fontSize: 15,
  },
  loadingInitial: {
    paddingVertical: 32,
    alignItems: 'center',
  },
  loadingMore: {
    paddingVertical: 20,
    alignItems: 'center',
  },
});
