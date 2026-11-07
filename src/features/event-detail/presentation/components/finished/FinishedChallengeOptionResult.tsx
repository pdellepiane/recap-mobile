import type { FinishedChallengeGuest } from '../../../data/finishedChallengeResults';
import { EventRecapShareBar } from '../recap/EventRecapShareBar';
import { FinishedChallengeGuestsRow } from './FinishedChallengeGuestsRow';
import { images } from '@/src/assets/images';
import { colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { Image, StyleSheet, Text, View } from 'react-native';

const BAR_HEIGHT = 32;

type Props = {
  label: string;
  percent: number;
  count: number;
  isCorrect: boolean;
  guests: FinishedChallengeGuest[];
  onPressGuests?: () => void;
  showGuests?: boolean;
  compact?: boolean;
};

export function FinishedChallengeOptionResult({
  label,
  percent,
  count,
  isCorrect,
  guests,
  onPressGuests,
  showGuests = true,
  compact = false,
}: Props) {
  const labelColor = isCorrect ? colors.accent[400] : colors.brand[300];

  return (
    <View style={[styles.block, compact && styles.blockCompact]}>
      <View style={styles.labelRow}>
        <Text style={[styles.label, { color: labelColor }]} numberOfLines={2}>
          {label}
        </Text>
        {isCorrect ? (
          <Image
            source={images.common.checkGreen}
            style={styles.check}
            resizeMode="contain"
            accessibilityElementsHidden
          />
        ) : null}
      </View>
      <View style={styles.barRow}>
        <EventRecapShareBar percent={percent} highlighted={isCorrect} height={BAR_HEIGHT} />
        <Text style={[styles.percent, { color: labelColor }]}>{percent}%</Text>
      </View>
      {showGuests && count > 0 ? (
        <FinishedChallengeGuestsRow count={count} guests={guests} onPress={onPressGuests} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  block: {
    marginTop: 22,
  },
  blockCompact: {
    marginTop: 8,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 10,
  },
  label: {
    fontFamily: fontFamilies.signikaSemiBold,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '600',
    flexShrink: 1,
  },
  check: {
    width: 16,
    height: 16,
  },
  barRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  percent: {
    minWidth: 48,
    fontFamily: fontFamilies.regular,
    fontSize: 20,
    lineHeight: 28,
    fontWeight: '400',
    textAlign: 'right',
  },
});
