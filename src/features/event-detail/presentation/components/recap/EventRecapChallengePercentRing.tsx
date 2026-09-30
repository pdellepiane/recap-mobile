import { useRecapCountUp } from '../../hooks/useRecapCountUp';
import { useTranslation } from '@/src/i18n';
import { colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

type Props = {
  percent: number;
  /** Wait before the arc and number count up. Share playback passes the recorder lead-in. */
  startDelayMs?: number;
};

const RING_COUNT_MS = 1200;

const RING_SIZE = 208;
const STROKE = 16;
const RADIUS = (RING_SIZE - STROKE) / 2;

function polar(cx: number, cy: number, radius: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + radius * Math.cos(rad), y: cy + radius * Math.sin(rad) };
}

function arcPath(percent: number): string {
  const sweep = Math.min(359.9, Math.max(0, percent) * 3.6);
  if (sweep <= 0) {
    return '';
  }
  const cx = RING_SIZE / 2;
  const cy = RING_SIZE / 2;
  const start = polar(cx, cy, RADIUS, 0);
  const end = polar(cx, cy, RADIUS, sweep);
  const large = sweep > 180 ? 1 : 0;
  return `M ${start.x} ${start.y} A ${RADIUS} ${RADIUS} 0 ${large} 1 ${end.x} ${end.y}`;
}

/** Donut percent for the closed-with-answer recap quiz. The arc and number count up together. */
export function EventRecapChallengePercentRing({ percent, startDelayMs = 0 }: Props) {
  const { t } = useTranslation();
  const target = Math.min(100, Math.max(0, Math.round(percent)));
  const clamped = useRecapCountUp(target, startDelayMs, RING_COUNT_MS);
  const path = arcPath(clamped);

  return (
    <View
      style={styles.ringWrap}
      accessibilityRole="text"
      accessibilityLabel={`${t('recap.percentOnly')} ${target}% ${t('recap.percentGotIt')}`}
    >
      <Svg width={RING_SIZE} height={RING_SIZE} style={StyleSheet.absoluteFill}>
        <Circle
          cx={RING_SIZE / 2}
          cy={RING_SIZE / 2}
          r={RADIUS}
          stroke={colors.background.primary}
          strokeWidth={STROKE}
          fill="none"
        />
        {path ? (
          <Path
            d={path}
            stroke={colors.brand[400]}
            strokeWidth={STROKE}
            strokeLinecap="round"
            fill="none"
          />
        ) : null}
      </Svg>
      <Text style={styles.ringKicker}>{t('recap.percentOnly')}</Text>
      <Text style={styles.ringValue}>{`${clamped}%`}</Text>
      <Text style={styles.ringKicker}>{t('recap.percentGotIt')}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  ringWrap: {
    width: RING_SIZE,
    height: RING_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 27,
  },
  ringKicker: {
    color: colors.neutral.primary,
    fontFamily: fontFamilies.semiBold,
    fontSize: 16,
    fontWeight: '600',
  },
  ringValue: {
    color: colors.brand[300],
    fontFamily: fontFamilies.semiBold,
    fontSize: 56,
    fontWeight: '700',
    marginTop: 2,
    marginBottom: 2,
  },
});
