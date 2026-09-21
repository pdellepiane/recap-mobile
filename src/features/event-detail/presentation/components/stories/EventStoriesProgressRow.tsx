import { colors } from '@/src/ui';
import { StyleSheet, View } from 'react-native';

type Props = {
  slideIds: readonly string[];
  currentIndex: number;
  progress: number;
  light?: boolean;
};

/** Segmented story/recap progress track (filled / active / upcoming). */
export function EventStoriesProgressRow({ slideIds, currentIndex, progress, light }: Props) {
  return (
    <View style={styles.progressRow}>
      {slideIds.map((id, i) => (
        <View key={id} style={styles.progressSegment}>
          <View style={[styles.progressTrack, light && styles.progressTrackLight]}>
            <View
              style={[
                styles.progressFill,
                light && styles.progressFillLight,
                {
                  width:
                    i < currentIndex
                      ? '100%'
                      : i === currentIndex
                        ? `${Math.round(progress * 100)}%`
                        : '0%',
                },
              ]}
            />
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  progressRow: {
    flexDirection: 'row',
    gap: 4,
    marginBottom: 12,
  },
  progressSegment: {
    flex: 1,
  },
  progressTrack: {
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.overlay.white35,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.neutral.primary,
    borderRadius: 2,
  },
  progressTrackLight: {
    backgroundColor: colors.overlay.black35,
  },
  progressFillLight: {
    backgroundColor: colors.neutral.onLime,
  },
});
