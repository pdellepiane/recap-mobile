import { appendRemoteImageEpoch, AppImage, colors, useRemoteImageCacheEpoch } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { StyleSheet, Text, View } from 'react-native';

type Props = {
  name: string;
  avatarUrl: string | null;
};

export function FinishedChallengeAnswerGuest({ name, avatarUrl }: Props) {
  const epoch = useRemoteImageCacheEpoch();
  const uri = avatarUrl ? appendRemoteImageEpoch(avatarUrl, epoch) : null;
  return (
    <View style={styles.guest}>
      {uri ? (
        <AppImage
          source={{ uri }}
          style={styles.avatar}
          contentFit="cover"
          cachePolicy="memory-disk"
        />
      ) : (
        <View style={[styles.avatar, styles.avatarFallback]}>
          <Text style={styles.avatarLetter}>{name.charAt(0).toUpperCase()}</Text>
        </View>
      )}
      <Text style={styles.guestName} numberOfLines={1}>
        {name}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  guest: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
  },
  avatarFallback: {
    backgroundColor: colors.background.elevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarLetter: {
    color: colors.neutral.primary,
    fontFamily: fontFamilies.bold,
    fontSize: 12,
    fontWeight: '700',
  },
  guestName: {
    flex: 1,
    color: colors.neutral.primary,
    fontFamily: fontFamilies.signikaRegular,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '400',
  },
});
