import type { FinishedChallengeGuest } from '../../../data/finishedChallengeResults';
import { appendRemoteImageEpoch, AppImage, colors, useRemoteImageCacheEpoch } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

const AVATAR = 36;
const AVATAR_OVERLAP = 12;

type Props = {
  guest: FinishedChallengeGuest;
  index: number;
};

export function FinishedChallengeGuestAvatar({ guest, index }: Props) {
  const epoch = useRemoteImageCacheEpoch();
  const uri = guest.avatarUrl ? appendRemoteImageEpoch(guest.avatarUrl, epoch) : null;
  return (
    <View style={[styles.avatarWrap, index > 0 && styles.avatarOverlap, { zIndex: index + 1 }]}>
      {uri ? (
        <AppImage
          source={{ uri }}
          style={styles.avatar}
          contentFit="cover"
          cachePolicy="memory-disk"
        />
      ) : (
        <View style={[styles.avatar, styles.avatarFallback]}>
          <Text style={styles.avatarLetter}>{guest.name.charAt(0).toUpperCase()}</Text>
        </View>
      )}
    </View>
  );
}

type MarkProps = {
  index: number;
};

export function FinishedChallengeGuestMark({ index }: MarkProps) {
  return (
    <View
      style={[
        styles.avatarWrap,
        styles.guestMark,
        index > 0 && styles.avatarOverlap,
        { zIndex: index + 1 },
      ]}
    >
      <Ionicons name="person" size={16} color={colors.neutral.primary} />
    </View>
  );
}

const styles = StyleSheet.create({
  avatarWrap: {
    width: AVATAR,
    height: AVATAR,
    borderRadius: AVATAR / 2,
    borderWidth: 2,
    borderColor: colors.background.primary,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  guestMark: {
    backgroundColor: colors.brand[500],
  },
  avatarOverlap: {
    marginLeft: -AVATAR_OVERLAP,
  },
  avatar: {
    width: '100%',
    height: '100%',
  },
  avatarFallback: {
    backgroundColor: colors.background.elevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarLetter: {
    color: colors.neutral.primary,
    fontFamily: fontFamilies.bold,
    fontSize: 11,
    fontWeight: '700',
  },
});
