import { isAlbumVideo, type AlbumPhoto } from '../../../data/eventAlbum';
import {
  EventDetailAlbumVideoBadge,
  EventDetailAlbumVideoPlaceholder,
} from './EventDetailAlbumVideoBadge';
import { images } from '@/src/assets/images';
import { useTranslation } from '@/src/i18n';
import { appendRemoteImageEpoch, AppImage, colors, useRemoteImageCacheEpoch } from '@/src/ui';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { memo, useCallback, useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

const COL_GAP = 8;

type Props = {
  photo: AlbumPhoto;
  width: number;
  /** When set, overrides height from `width / aspectRatio` (e.g. 3-photo hero grid). */
  height?: number;
  marginBottom?: number;
  onAlbumPhotoLike?: (photoId: string) => void;
  onAlbumPhotoPress?: (photoId: string) => void;
  /** Host assigns this photo's person to the correct person. */
  assignLabel?: string;
  onAssignPerson?: () => void;
};

export const EventDetailAlbumTile = memo(function EventDetailAlbumTile({
  photo,
  width,
  height: heightProp,
  marginBottom = COL_GAP,
  onAlbumPhotoLike,
  onAlbumPhotoPress,
  assignLabel,
  onAssignPerson,
}: Props) {
  const { t } = useTranslation();
  const mediaCacheEpoch = useRemoteImageCacheEpoch();
  const onLikePress = useCallback(() => {
    if (!onAlbumPhotoLike || photo.id.startsWith('local-')) {
      return;
    }
    onAlbumPhotoLike(photo.id);
  }, [onAlbumPhotoLike, photo.id]);
  const onPhotoPress = useCallback(() => {
    onAlbumPhotoPress?.(photo.id);
  }, [onAlbumPhotoPress, photo.id]);
  const canLike = useMemo(
    () => Boolean(onAlbumPhotoLike && !photo.id.startsWith('local-')),
    [onAlbumPhotoLike, photo.id],
  );
  const tileH = useMemo(
    () => heightProp ?? width / photo.aspectRatio,
    [heightProp, photo.aspectRatio, width],
  );
  const isVideo = isAlbumVideo(photo);
  const photoUri = useMemo(() => {
    // Video files cannot be drawn as images; wait for the server thumbnail.
    const source = isVideo ? photo.thumbnailUri : (photo.thumbnailUri ?? photo.uri);
    return source ? appendRemoteImageEpoch(source, mediaCacheEpoch) : null;
  }, [isVideo, mediaCacheEpoch, photo.thumbnailUri, photo.uri]);
  const liked = photo.likedByMe === true;
  const heartColor = useMemo(() => (liked ? colors.states.error : colors.neutral.primary), [liked]);
  const authorAvatarUri = useMemo(
    () =>
      photo.authorAvatarUrl ? appendRemoteImageEpoch(photo.authorAvatarUrl, mediaCacheEpoch) : null,
    [mediaCacheEpoch, photo.authorAvatarUrl],
  );
  const tileWrapStyle = useMemo(
    () => [styles.tileWrap, { width, marginBottom }],
    [marginBottom, width],
  );
  const tileImageStyle = useMemo(
    () => [styles.tileImage, { width, height: tileH }],
    [tileH, width],
  );
  return (
    <View style={tileWrapStyle}>
      <Pressable
        onPress={onPhotoPress}
        disabled={!onAlbumPhotoPress}
        accessibilityRole="button"
        accessibilityLabel={t(isVideo ? 'eventDetail.videoA11y' : 'eventDetail.photoA11y', {
          author: photo.authorShort,
        })}
      >
        {photoUri ? (
          <AppImage
            source={{ uri: photoUri }}
            style={tileImageStyle}
            contentFit="cover"
            cachePolicy="memory-disk"
            transition={150}
          />
        ) : (
          <View style={tileImageStyle}>
            <EventDetailAlbumVideoPlaceholder />
          </View>
        )}
        {isVideo ? <EventDetailAlbumVideoBadge durationSeconds={photo.durationSeconds} /> : null}
      </Pressable>
      {onAssignPerson ? (
        <Pressable
          style={styles.assign}
          onPress={onAssignPerson}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={assignLabel}
        >
          <Ionicons name="person-add-outline" size={18} color={colors.neutral.primary} />
        </Pressable>
      ) : null}
      <View style={styles.tileOverlay} pointerEvents="box-none">
        <View style={styles.tileMetaRow} pointerEvents="box-none">
          <View style={styles.author} pointerEvents="none">
            {authorAvatarUri ? (
              <AppImage
                source={{ uri: authorAvatarUri }}
                style={styles.authorAvatar}
                contentFit="cover"
                cachePolicy="memory-disk"
              />
            ) : (
              <View style={[styles.authorAvatar, styles.authorAvatarPh]}>
                <Text style={styles.authorAvatarLetter}>
                  {photo.authorShort.charAt(0).toUpperCase()}
                </Text>
              </View>
            )}
            <Text style={styles.authorName} numberOfLines={1}>
              {photo.authorShort}
            </Text>
          </View>
          {canLike ? (
            <Pressable
              style={styles.likes}
              onPress={onLikePress}
              accessibilityRole="button"
              accessibilityLabel={t('eventDetail.albumLikeA11y')}
              hitSlop={8}
            >
              <Image
                source={images.common.heart}
                style={styles.heartIcon}
                contentFit="contain"
                tintColor={heartColor}
              />
              <Text style={styles.likesCount}>{String(photo.likes)}</Text>
            </Pressable>
          ) : (
            <View style={styles.likes} pointerEvents="none">
              <Image
                source={images.common.heart}
                style={styles.heartIcon}
                contentFit="contain"
                tintColor={heartColor}
              />
              <Text style={styles.likesCount}>{String(photo.likes)}</Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  tileWrap: {
    overflow: 'hidden',
    backgroundColor: colors.background.tertiary,
  },
  tileImage: {
    backgroundColor: colors.background.tertiary,
  },
  assign: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.overlay.black55,
  },
  tileOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 8,
    paddingVertical: 8,
    backgroundColor: colors.overlay.black55,
  },
  tileMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  author: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minWidth: 0,
  },
  authorAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
  },
  authorAvatarPh: {
    backgroundColor: colors.background.elevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  authorAvatarLetter: {
    color: colors.neutral.primary,
    fontSize: 11,
    fontWeight: '700',
  },
  authorName: {
    flex: 1,
    color: colors.neutral.primary,
    fontSize: 12,
    fontWeight: '600',
  },
  likes: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  heartIcon: {
    width: 16,
    height: 16,
  },
  likesCount: {
    color: colors.neutral.primary,
    fontSize: 12,
    fontWeight: '600',
  },
});
