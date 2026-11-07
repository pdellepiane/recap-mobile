import type { FinishedPhotoResultItem } from '../../../data/finishedChallengeResults';
import { images } from '@/src/assets/images';
import {
  appendRemoteImageEpoch,
  AppImage,
  colors,
  initialsFromFullName,
  useRemoteImageCacheEpoch,
} from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';

const AUTHOR_COLORS = [
  colors.accent[600],
  colors.brand[400],
  colors.states.error,
  colors.states.warning,
  colors.brand[700],
] as const;

function colorForName(name: string): string {
  let hash = 0;
  for (let index = 0; index < name.length; index += 1) {
    hash = (hash + name.charCodeAt(index)) % AUTHOR_COLORS.length;
  }
  return AUTHOR_COLORS[hash] ?? colors.brand[400];
}

type Props = {
  photo: FinishedPhotoResultItem;
  size: number;
  onPress: () => void;
};

export function FinishedChallengePhotoTile({ photo, size, onPress }: Props) {
  const epoch = useRemoteImageCacheEpoch();
  const uri = appendRemoteImageEpoch(photo.imageUrl, epoch);
  const avatarUri = photo.authorAvatarUrl
    ? appendRemoteImageEpoch(photo.authorAvatarUrl, epoch)
    : null;
  const initials = initialsFromFullName(photo.authorName || '?');

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={photo.authorName}
      style={[styles.tile, { width: size, height: size }]}
    >
      <AppImage
        source={{ uri }}
        style={styles.image}
        contentFit="cover"
        cachePolicy="memory-disk"
      />
      <View style={styles.overlay}>
        <View style={styles.author}>
          {avatarUri ? (
            <AppImage source={{ uri: avatarUri }} style={styles.avatar} contentFit="cover" />
          ) : (
            <View style={[styles.avatar, { backgroundColor: colorForName(photo.authorName) }]}>
              <Text style={styles.initials}>{initials}</Text>
            </View>
          )}
          <Text style={styles.name} numberOfLines={1}>
            {photo.authorName}
          </Text>
        </View>
        <View style={styles.likes}>
          <Text style={styles.likeCount}>{photo.likes}</Text>
          <Image
            key={photo.likedByMe === true ? 'liked' : 'unliked'}
            source={images.common.heart}
            style={styles.heart}
            contentFit="contain"
            tintColor={photo.likedByMe === true ? colors.states.error : colors.neutral.primary}
          />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: colors.background.elevated,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  overlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 8,
    paddingVertical: 8,
    backgroundColor: colors.overlay.black55,
  },
  author: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minWidth: 0,
  },
  avatar: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    color: colors.neutral.onLime,
    fontFamily: fontFamilies.bold,
    fontSize: 8,
    lineHeight: 10,
    fontWeight: '700',
  },
  name: {
    flex: 1,
    color: colors.neutral.primary,
    fontFamily: fontFamilies.medium,
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '500',
  },
  likes: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  likeCount: {
    color: colors.neutral.primary,
    fontFamily: fontFamilies.medium,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
  },
  heart: {
    width: 14,
    height: 14,
  },
});
