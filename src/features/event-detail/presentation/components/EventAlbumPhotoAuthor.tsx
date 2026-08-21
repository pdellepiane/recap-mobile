import { colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

type Props = {
  authorName: string;
  avatarUri: string | null;
};

export function EventAlbumPhotoAuthor({ authorName, avatarUri }: Props) {
  return (
    <View style={styles.author}>
      {avatarUri ? (
        <Image
          source={{ uri: avatarUri }}
          style={styles.authorAvatar}
          contentFit="cover"
          cachePolicy="memory-disk"
        />
      ) : (
        <View style={[styles.authorAvatar, styles.authorAvatarPh]}>
          <Text style={styles.authorAvatarLetter}>
            {authorName.charAt(0).toUpperCase()}
          </Text>
        </View>
      )}
      <Text style={styles.authorName} numberOfLines={1}>
        {authorName}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  author: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minWidth: 0,
  },
  authorAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  authorAvatarPh: {
    backgroundColor: colors.background.elevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  authorAvatarLetter: {
    color: colors.neutral.primary,
    fontSize: 16,
    fontWeight: '700',
  },
  authorName: {
    flex: 1,
    color: colors.neutral.primary,
    fontSize: 16,
    lineHeight: 24,
    fontFamily: fontFamilies.signikaSemiBold,
    fontWeight: '600',
  },
});
