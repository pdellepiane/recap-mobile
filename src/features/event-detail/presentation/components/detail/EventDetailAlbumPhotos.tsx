import {
  albumLayoutBlockKey,
  type AlbumLayoutBlock,
  type HeroStackLayout,
} from '../../../data/eventAlbumLayout';
import { EventDetailAlbumFaceSearchFilterPill } from './EventDetailAlbumFaceSearchFilterPill';
import { EventDetailAlbumFaceSearchProgress } from './EventDetailAlbumFaceSearchProgress';
import { EventDetailAlbumLayoutBlock } from './EventDetailAlbumLayoutBlock';
import { useTranslation } from '@/src/i18n';
import { colors, ImageSkeleton, Spinner } from '@/src/ui';
import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

type Props = {
  contentW: number;
  colW: number;
  heroStackLayout: HeroStackLayout;
  layoutBlocks: AlbumLayoutBlock[];
  showInitialLoading: boolean;
  showHostEmpty: boolean;
  isFaceSearchActive: boolean;
  isFaceSearchLoading: boolean;
  isLoadingMore: boolean;
  onClearFaceSearch: () => void;
  onAlbumPhotoLike?: (photoId: string) => void;
  onAlbumPhotoPress?: (photoId: string) => void;
};

export const EventDetailAlbumPhotos = memo(function EventDetailAlbumPhotos({
  contentW,
  colW,
  heroStackLayout,
  layoutBlocks,
  showInitialLoading,
  showHostEmpty,
  isFaceSearchActive,
  isFaceSearchLoading,
  isLoadingMore,
  onClearFaceSearch,
  onAlbumPhotoLike,
  onAlbumPhotoPress,
}: Props) {
  const { t } = useTranslation();

  return (
    <>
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
              onAlbumPhotoLike={onAlbumPhotoLike}
              onAlbumPhotoPress={onAlbumPhotoPress}
            />
          ))}
          {isLoadingMore ? (
            <View style={styles.loadingMore}>
              <Spinner />
            </View>
          ) : null}
        </>
      )}
    </>
  );
});

const styles = StyleSheet.create({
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
