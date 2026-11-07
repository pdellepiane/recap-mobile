import { colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { StyleSheet, Text, View } from 'react-native';

type Props = {
  title: string;
  countLabel: string;
};

export function FinishedChallengeAnswersHeader({ title, countLabel }: Props) {
  return (
    <View style={styles.titleRow}>
      <Text style={styles.title}>{title}</Text>
      <View style={styles.badge}>
        <Text style={styles.badgeText}>{countLabel}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  title: {
    color: colors.neutral.primary,
    fontFamily: fontFamilies.signikaRegular,
    fontSize: 28,
    lineHeight: 36,
    fontWeight: '400',
  },
  badge: {
    backgroundColor: colors.background.elevated,
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeText: {
    color: colors.neutral.primary,
    fontFamily: fontFamilies.signikaRegular,
    fontSize: 20,
    lineHeight: 28,
    fontWeight: '400',
  },
});
