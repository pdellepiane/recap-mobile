import type { AlbumPhoto } from '../../../data/eventAlbum';
import { albumLayoutBlockKey } from '../../../data/eventAlbumLayout';
import { useEventDetailAlbumTab } from '../../hooks/useEventDetailAlbumTab';
import { EventDetailAlbumFaceSearchFilterPill } from './EventDetailAlbumFaceSearchFilterPill';
import { EventDetailAlbumFaceSearchProgress } from './EventDetailAlbumFaceSearchProgress';
import { EventDetailAlbumLayoutBlock } from './EventDetailAlbumLayoutBlock';
import { useTranslation } from '@/src/i18n';
import { colors, ImageSkeleton, Spinner } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { Ionicons } from '@expo/vector-icons';
import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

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
      <View style={styles.titleRow}>
        <Text style={styles.sectionTitle}>{t('eventDetail.albumTitle')}</Text>
        {showExport ? (
          <Pressable
            style={styles.exportButton}
            onPress={onAlbumPhotosExport}
            accessibilityRole="button"
            accessibilityLabel={t('eventDetail.albumExportA11y')}
            hitSlop={8}
          >
            <Ionicons name="download-outline" size={22} color={colors.neutral.primary} />
          </Pressable>
        ) : null}
      </View>

      {isFaceSearchActive ? (
        <EventDetailAlbumFaceSearchFilterPill onClear={onClearFaceSearch} />
      ) : null}

      {isFaceSearchLoading ? (
        <EventDetailAlbumFaceSearchProgress visible />
      ) : showInitialLoading ? (
        <View style={styles.skeletonGrid}>
          {Array.from({ length: 4 }, (_, index) => (
            <View key={index} style={[styles.skeletonTile, { width: colW, height: colW }]}>
              <ImageSkeleton />
            </View>
          ))}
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
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  sectionTitle: {
    flex: 1,
    color: colors.neutral.primary,
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 24,
    fontFamily: fontFamilies.signikaSemiBold,
  },
  exportButton: {
    padding: 2,
  },
  empty: {
    color: colors.neutral.secondary,
    fontSize: 15,
  },
  skeletonGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  skeletonTile: {
    overflow: 'hidden',
    backgroundColor: colors.background.tertiary,
  },
  loadingMore: {
    paddingVertical: 20,
    alignItems: 'center',
  },
});
