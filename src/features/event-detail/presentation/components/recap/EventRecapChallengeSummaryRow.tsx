import { useRecapCountUp } from '../../hooks/useRecapCountUp';
import { EventRecapChallengeSummaryCheck } from './EventRecapChallengeSummaryCheck';
import { EventRecapShareBar } from './EventRecapShareBar';
import type { RecapChallengeOptionShare } from '@/src/features/event-detail/data/eventRecap';
import { colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { StyleSheet, Text, View } from 'react-native';

type Props = {
  share: RecapChallengeOptionShare;
  index: number;
  startDelayMs: number;
};

const GROW_DELAY_MS = 280;
const GROW_STAGGER_MS = 110;
const GROW_MS = 900;

function growDelay(index: number, startDelayMs: number): number {
  return startDelayMs + GROW_DELAY_MS + index * GROW_STAGGER_MS;
}

/** One quiz option: label, share bar that grows in, and a counting percent. */
export function EventRecapChallengeSummaryRow({ share, index, startDelayMs }: Props) {
  const delayMs = growDelay(index, startDelayMs);
  const shownPercent = useRecapCountUp(share.percent, delayMs, GROW_MS);
  const tone = share.isCorrect ? styles.correctTone : null;

  return (
    <View style={styles.row}>
      <View style={styles.labelRow}>
        <Text style={[styles.label, tone]} numberOfLines={1}>
          {share.label}
        </Text>
        {share.isCorrect ? <EventRecapChallengeSummaryCheck /> : null}
      </View>
      <View style={styles.barRow}>
        <EventRecapShareBar percent={shownPercent} highlighted={share.isCorrect} />
        <Text style={[styles.percent, tone]}>{`${shownPercent}%`}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    gap: 12,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  label: {
    flexShrink: 1,
    color: colors.brand[300],
    fontFamily: fontFamilies.signikaSemiBold,
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 24,
  },
  correctTone: {
    color: colors.accent[400],
  },
  barRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  percent: {
    minWidth: 44,
    color: colors.brand[300],
    fontFamily: fontFamilies.regular,
    fontSize: 20,
    fontWeight: '400',
    lineHeight: 28,
  },
});
