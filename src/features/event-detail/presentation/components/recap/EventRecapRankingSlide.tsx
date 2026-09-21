import type { RankingMedal, RankingRow } from '../../../data/eventRanking';
import { EventRecapConfetti } from './EventRecapConfetti';
import { images } from '@/src/assets/images';
import { useTranslation } from '@/src/i18n';
import { colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Props = {
  rankings: RankingRow[];
};

const TOP_N = 3;
const BADGE_SIZE = 60;

const PLACE_BADGE: Record<RankingMedal, number> = {
  gold: images.eventDetail.recapStories.ranking.first,
  silver: images.eventDetail.recapStories.ranking.second,
  bronze: images.eventDetail.recapStories.ranking.third,
};

function formatPoints(value: number): string {
  return new Intl.NumberFormat('en-US').format(value);
}

function placeBadgeSource(row: RankingRow) {
  if (row.medal) {
    return PLACE_BADGE[row.medal];
  }
  if (row.rank === 1) {
    return PLACE_BADGE.gold;
  }
  if (row.rank === 2) {
    return PLACE_BADGE.silver;
  }
  return PLACE_BADGE.bronze;
}

function RankingGuestRow({ row, isLeader }: { row: RankingRow; isLeader: boolean }) {
  const { t } = useTranslation();

  return (
    <View
      style={[styles.row, isLeader ? styles.rowLeader : styles.rowRest]}
      accessibilityRole="text"
      accessibilityLabel={t('recap.rankingA11y', {
        rank: row.rank,
        name: row.name,
        points: row.points,
      })}
    >
      <Image
        source={placeBadgeSource(row)}
        style={styles.badge}
        resizeMode="cover"
        accessibilityElementsHidden
      />
      <Text style={[styles.name, isLeader ? styles.nameLeader : styles.nameRest]} numberOfLines={2}>
        {row.name}
      </Text>
      <View style={styles.pointsCol}>
        <Text
          style={[styles.pointsValue, isLeader ? styles.pointsValueLeader : styles.pointsValueRest]}
        >
          {formatPoints(row.points)}
        </Text>
        <Text
          style={[styles.pointsUnit, isLeader ? styles.pointsUnitLeader : styles.pointsUnitRest]}
        >
          {t('recap.rankingPoints')}
        </Text>
      </View>
    </View>
  );
}

/** One recap story: top guests on a lime stage. */
export function EventRecapRankingSlide({ rankings }: Props) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const rows = rankings.slice(0, TOP_N);

  return (
    <View
      style={[styles.root, { paddingTop: insets.top + 92, paddingBottom: insets.bottom + 108 }]}
    >
      <Image
        source={images.eventDetail.recapStories.ranking.leftLeaf}
        style={styles.unionLeft}
        resizeMode="contain"
        tintColor={colors.accent[500]}
        accessibilityElementsHidden
      />
      <Image
        source={images.eventDetail.recapStories.ranking.rightLeaf}
        style={styles.unionRight}
        resizeMode="contain"
        accessibilityElementsHidden
      />

      <EventRecapConfetti source={images.eventDetail.recapStories.ranking.crown} />

      <Text style={styles.title} numberOfLines={2}>
        {t('recap.rankingTitle')}
      </Text>

      <View style={styles.list}>
        {rows.map((row, index) => (
          <View key={row.id} style={index === 0 ? styles.leaderBlock : undefined}>
            {index === 0 ? (
              <Image
                source={images.eventDetail.recapStories.ranking.crown}
                style={styles.crown}
                resizeMode="contain"
                accessibilityElementsHidden
              />
            ) : null}
            <RankingGuestRow row={row} isLeader={index === 0} />
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: colors.accent[300],
    paddingHorizontal: 20,
  },
  unionLeft: {
    position: 'absolute',
    left: 0,
    bottom: 0,
    width: 300,
    height: 350,
  },
  unionRight: {
    position: 'absolute',
    right: -25,
    bottom: 185,
    width: 168,
    height: 168,
  },
  title: {
    color: colors.background.primary,
    fontFamily: fontFamilies.bold,
    fontSize: 48,
    fontWeight: '800',
    marginBottom: 20,
    textAlign: 'center',
  },
  list: {
    gap: 16,
    zIndex: 1,
  },
  leaderBlock: {
    marginBottom: 0,
  },
  crown: {
    width: 56,
    height: 44,
    marginLeft: 22,
    marginBottom: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 93,
    paddingVertical: 16.5,
    paddingHorizontal: 20,
    borderRadius: 24,
    gap: 12,
  },
  rowLeader: {
    backgroundColor: colors.background.primary,
  },
  rowRest: {
    backgroundColor: colors.neutral.primary,
  },
  badge: {
    width: BADGE_SIZE,
    height: BADGE_SIZE,
    borderRadius: 14,
  },
  name: {
    flex: 1,
    minWidth: 0,
    fontFamily: fontFamilies.medium,
    fontSize: 24,
    fontWeight: '500',
  },
  nameLeader: {
    color: colors.neutral.primary,
  },
  nameRest: {
    color: colors.neutral.onLime,
  },
  pointsCol: {
    alignItems: 'flex-end',
  },
  pointsValue: {
    fontFamily: fontFamilies.bold,
    fontSize: 24,
    fontWeight: '700',
  },
  pointsValueLeader: {
    color: colors.neutral.primary,
  },
  pointsValueRest: {
    color: colors.background.primary,
  },
  pointsUnit: {
    fontFamily: fontFamilies.bold,
    fontSize: 16,
    fontWeight: '700',
  },
  pointsUnitLeader: {
    color: colors.accent[400],
  },
  pointsUnitRest: {
    color: colors.brand[700],
  },
});
