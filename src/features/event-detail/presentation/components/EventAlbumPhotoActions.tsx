import { images } from '@/src/assets/images';
import { colors } from '@/src/ui';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type Props = {
  liked: boolean;
  canLike: boolean;
  likes: number;
  onDownloadPress: () => void;
  onLikePress: () => void;
  downloadA11y: string;
  likeA11y: string;
};

export function EventAlbumPhotoActions({
  liked,
  canLike,
  likes,
  onDownloadPress,
  onLikePress,
  downloadA11y,
  likeA11y,
}: Props) {
  return (
    <View style={styles.actions}>
      <Pressable
        style={styles.action}
        onPress={onDownloadPress}
        accessibilityRole="button"
        accessibilityLabel={downloadA11y}
        hitSlop={8}
      >
        <Ionicons name="download-outline" size={22} color={colors.neutral.primary} />
      </Pressable>

      {canLike ? (
        <Pressable
          style={styles.likes}
          onPress={onLikePress}
          accessibilityRole="button"
          accessibilityLabel={likeA11y}
          hitSlop={8}
        >
          <Image
            source={images.common.heart}
            style={styles.heartIcon}
            contentFit="contain"
            tintColor={liked ? colors.states.error : colors.neutral.primary}
          />
          <Text style={styles.likesCount}>{String(likes)}</Text>
        </Pressable>
      ) : (
        <View style={styles.likes}>
          <Image
            source={images.common.heart}
            style={styles.heartIcon}
            contentFit="contain"
            tintColor={liked ? colors.states.error : colors.neutral.primary}
          />
          <Text style={styles.likesCount}>{String(likes)}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
  },
  action: {
    padding: 2,
  },
  likes: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  heartIcon: {
    width: 22,
    height: 22,
  },
  likesCount: {
    color: colors.neutral.primary,
    fontSize: 16,
    lineHeight: 24,
    fontFamily: 'Signika-SemiBold',
    fontWeight: '600',
  },
});
