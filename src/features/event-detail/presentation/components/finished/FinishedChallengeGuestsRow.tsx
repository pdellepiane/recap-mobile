import type { FinishedChallengeGuest } from '../../../data/finishedChallengeResults';
import { FinishedChallengeGuestAvatar, FinishedChallengeGuestMark } from './FinishedChallengeGuestAvatar';
import { useTranslation } from '@/src/i18n';
import { colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

const VISIBLE_GUESTS = 3;

type Props = {
  count: number;
  guests: FinishedChallengeGuest[];
  onPress?: () => void;
};

export function FinishedChallengeGuestsRow({ count, guests, onPress }: Props) {
  const { t } = useTranslation();
  const visibleGuests = guests.slice(0, VISIBLE_GUESTS);

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole="button"
      accessibilityLabel={t('challenges.finishedGuestCount', { count })}
      style={styles.guestsRow}
    >
      <View style={styles.avatars}>
        {visibleGuests.map((guest, index) => (
          <FinishedChallengeGuestAvatar key={guest.id} guest={guest} index={index} />
        ))}
        <FinishedChallengeGuestMark index={visibleGuests.length} />
      </View>
      <Text style={styles.guestCount} numberOfLines={1}>
        {t('challenges.finishedGuestCount', { count })}
      </Text>
      <Ionicons name="chevron-forward" size={16} color={colors.neutral.primary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  guestsRow: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 8,
  },
  avatars: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  guestCount: {
    color: colors.neutral.primary,
    fontFamily: fontFamilies.regular,
    fontSize: 15,
    fontWeight: '400',
  },
});
