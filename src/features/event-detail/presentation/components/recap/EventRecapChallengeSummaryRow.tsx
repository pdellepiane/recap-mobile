import { useRecapCountUp } from '../../hooks/useRecapCountUp';
import { EventRecapChallengeSummaryCheck } from './EventRecapChallengeSummaryCheck';
import type { RecapChallengeOptionShare } from '@/src/features/event-detail/data/eventRecap';
import { colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { useEffect } from 'react';
import { StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

type Props = {
  share: RecapChallengeOptionShare;
  index: number;
  startDelayMs: number;
};

const TRACK_HEIGHT = 45.67;
const TRACK_BORDER = 2;
const TRACK_PADDING = 6;
const FILL_HEIGHT = TRACK_HEIGHT - TRACK_BORDER * 2 - TRACK_PADDING * 2;
const GROW_DELAY_MS = 280;
const GROW_STAGGER_MS = 110;
const GROW_MS = 900;
const growEasing = Easing.out(Easing.cubic);

function growDelay(index: number, startDelayMs: number): number {
  return startDelayMs + GROW_DELAY_MS + index * GROW_STAGGER_MS;
}

/** One quiz option: label, share bar that grows in, and a counting percent. */
export function EventRecapChallengeSummaryRow({ share, index, startDelayMs }: Props) {
  const innerWidth = useSharedValue(0);
  const grow = useSharedValue(0);
  const delayMs = growDelay(index, startDelayMs);
  const shownPercent = useRecapCountUp(share.percent, delayMs, GROW_MS);

  useEffect(() => {
    grow.value = withDelay(delayMs, withTiming(1, { duration: GROW_MS, easing: growEasing }));
  }, [delayMs, grow]);

  const fillStyle = useAnimatedStyle(() => {
    const target = Math.max(FILL_HEIGHT, (innerWidth.value * share.percent) / 100);
    return {
      width: FILL_HEIGHT + (target - FILL_HEIGHT) * grow.value,
      opacity: Math.min(1, grow.value * 4),
    };
  });

  const onInnerLayout = (event: LayoutChangeEvent) => {
    innerWidth.value = event.nativeEvent.layout.width;
  };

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
        <View style={[styles.track, share.isCorrect ? styles.trackCorrect : null]}>
          <View style={styles.trackInner} onLayout={onInnerLayout}>
            {share.percent > 0 ? (
              <Animated.View
                style={[styles.fill, share.isCorrect ? styles.fillCorrect : null, fillStyle]}
              />
            ) : null}
          </View>
        </View>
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
  track: {
    flex: 1,
    height: TRACK_HEIGHT,
    padding: TRACK_PADDING,
    borderRadius: TRACK_HEIGHT / 2,
    borderWidth: TRACK_BORDER,
    borderColor: colors.transparent.white,
    backgroundColor: '#111111',
  },
  trackCorrect: {
    borderColor: colors.accent[400],
  },
  trackInner: {
    flex: 1,
    justifyContent: 'center',
  },
  fill: {
    height: FILL_HEIGHT,
    borderRadius: FILL_HEIGHT / 2,
    backgroundColor: colors.brand[300],
  },
  fillCorrect: {
    backgroundColor: colors.accent[300],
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
