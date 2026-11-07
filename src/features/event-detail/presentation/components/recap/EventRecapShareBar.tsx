import { colors } from '@/src/ui';
import { StyleSheet, View } from 'react-native';

type Props = {
  /** 0–100. Pass the live count-up value so the fill moves with the number. */
  percent: number;
  highlighted?: boolean;
  /** Outer track height. Recap stories use the default; finished results use a shorter bar. */
  height?: number;
};

const TRACK_HEIGHT = 45.67;
const TRACK_BORDER = 2;
const TRACK_PADDING = 6;

/** Rounded share bar. Width follows `percent`, the same value the percent ring counts. */
export function EventRecapShareBar({
  percent,
  highlighted = false,
  height = TRACK_HEIGHT,
}: Props) {
  const clamped = Math.min(100, Math.max(0, percent));
  const padding = Math.max(4, Math.round((TRACK_PADDING * height) / TRACK_HEIGHT));
  const fillHeight = height - TRACK_BORDER * 2 - padding * 2;

  return (
    <View
      style={[
        styles.track,
        highlighted ? styles.trackHighlighted : null,
        {
          height,
          padding,
          borderRadius: height / 2,
        },
      ]}
    >
      <View style={styles.trackInner}>
        {clamped > 0 ? (
          <View
            style={[
              styles.fill,
              highlighted ? styles.fillHighlighted : null,
              {
                height: fillHeight,
                minWidth: fillHeight,
                borderRadius: fillHeight / 2,
                width: `${clamped}%`,
              },
            ]}
          />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flex: 1,
    borderWidth: TRACK_BORDER,
    borderColor: colors.transparent.white,
    backgroundColor: colors.events.recapBarTrack,
  },
  trackHighlighted: {
    borderColor: colors.accent[400],
  },
  trackInner: {
    flex: 1,
    justifyContent: 'center',
  },
  fill: {
    maxWidth: '100%',
    backgroundColor: colors.brand[300],
  },
  fillHighlighted: {
    backgroundColor: colors.accent[300],
  },
});
