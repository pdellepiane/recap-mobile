import { images } from '@/src/assets/images';
import type {
  RecapChallengeOpen,
  RecapChallengeOpenAnswer,
} from '@/src/features/event-detail/data/eventRecap';
import { useTranslation } from '@/src/i18n';
import { colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Props = {
  challenge: RecapChallengeOpen;
};

const WORD_COLORS = [
  colors.neutral.primary,
  colors.brand[400],
  colors.accent[500],
  colors.neutral.secondary,
  colors.brand[500],
  colors.accent[400],
  colors.brand[300],
] as const;

const MAX_WORDS = 18;

function hashText(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

function centerHeavy(row: RecapChallengeOpenAnswer[]): RecapChallengeOpenAnswer[] {
  const sorted = [...row].sort(
    (a, b) => b.totalAnswers - a.totalAnswers || a.text.localeCompare(b.text),
  );
  const centered: RecapChallengeOpenAnswer[] = [];
  sorted.forEach((item, index) => {
    if (index % 2 === 0) {
      centered.push(item);
    } else {
      centered.unshift(item);
    }
  });
  return centered;
}

/** Ellipse of rows: narrow at the poles, widest in the middle. */
function cloudRows(answers: RecapChallengeOpenAnswer[]): RecapChallengeOpenAnswer[][] {
  const items = [...answers]
    .filter((answer) => answer.text.trim())
    .sort((a, b) => b.totalAnswers - a.totalAnswers || a.text.localeCompare(b.text))
    .slice(0, MAX_WORDS);
  if (items.length === 0) {
    return [];
  }
  if (items.length <= 3) {
    return [centerHeavy(items)];
  }

  const rowCount = items.length <= 8 ? 4 : items.length <= 12 ? 5 : 6;
  const capacities = Array.from({ length: rowCount }, (_, index) => {
    const bulge = Math.sin(Math.PI * ((index + 0.5) / rowCount));
    return Math.max(1, Math.round(1 + bulge * Math.min(4, items.length / 3)));
  });
  let capacitySum = capacities.reduce((sum, value) => sum + value, 0);
  const mid = Math.floor((rowCount - 1) / 2);
  while (capacitySum < items.length) {
    capacities[mid] += 1;
    capacitySum += 1;
  }

  const rowOrder: number[] = [mid];
  for (let distance = 1; distance < rowCount; distance += 1) {
    if (mid - distance >= 0) {
      rowOrder.push(mid - distance);
    }
    if (mid + distance < rowCount) {
      rowOrder.push(mid + distance);
    }
  }

  const rows: RecapChallengeOpenAnswer[][] = capacities.map(() => []);
  let next = 0;
  for (const rowIndex of rowOrder) {
    while (rows[rowIndex].length < capacities[rowIndex] && next < items.length) {
      rows[rowIndex].push(items[next]);
      next += 1;
    }
  }
  while (next < items.length) {
    rows[mid].push(items[next]);
    next += 1;
  }

  return rows.filter((row) => row.length > 0).map(centerHeavy);
}

function wordStyle(count: number, maxCount: number, text: string) {
  const weight = maxCount <= 0 ? 0.45 : Math.min(1, count / maxCount);
  const fontSize = 13 + Math.round(weight * 31);
  const color = WORD_COLORS[hashText(text) % WORD_COLORS.length];
  const fontFamily = weight >= 0.62 ? fontFamilies.bold : fontFamilies.semiBold;
  return {
    color,
    fontSize,
    lineHeight: fontSize + 4,
    fontFamily,
    fontWeight: (weight >= 0.62 ? '700' : '600') as '700' | '600',
  };
}

/** Dark open-question recap — PREGUNTA chip and weighted word cloud. */
export function EventRecapChallengeOpenStory({ challenge }: Props) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const headline = challenge.question.trim() || challenge.title.trim();
  const rows = cloudRows(challenge.answers);
  const maxCount = challenge.answers.reduce((max, answer) => Math.max(max, answer.totalAnswers), 0);

  return (
    <View
      style={[styles.root, { paddingTop: insets.top + 92, paddingBottom: insets.bottom + 108 }]}
    >
      <View style={styles.headerCard}>
        <Image
          source={images.eventDetail.recapStories.challenges.openBg}
          style={styles.headerBg}
          resizeMode="cover"
          accessibilityElementsHidden
        />
        <View style={styles.chip}>
          <Image
            source={images.eventDetail.recapStories.challenges.chipIcon}
            style={styles.chipIcon}
            resizeMode="contain"
            accessibilityElementsHidden
          />
          <Text style={styles.chipLabel}>{t('recap.preguntaChip')}</Text>
        </View>
        {headline ? (
          <Text style={styles.headline} numberOfLines={3}>
            {headline}
          </Text>
        ) : null}
      </View>

      {rows.length === 0 ? (
        <View style={styles.cloudStage}>
          <Text style={styles.empty}>{t('recap.challengeNoAnswers')}</Text>
        </View>
      ) : (
        <View style={styles.cloudStage}>
          {rows.map((row, rowIndex) => (
            <View key={`cloud-row-${rowIndex}`} style={styles.cloudRow}>
              {row.map((answer) => (
                <Text
                  key={`${answer.text}-${answer.totalAnswers}`}
                  style={[styles.word, wordStyle(answer.totalAnswers, maxCount, answer.text)]}
                  numberOfLines={1}
                >
                  {answer.text}
                </Text>
              ))}
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: colors.background.primary,
  },
  headerCard: {
    overflow: 'hidden',
    marginHorizontal: 24,
    marginTop: 25,
    paddingBottom: 22,
    borderRadius: 16,
    backgroundColor: colors.background.elevated,
    alignItems: 'center',
  },
  headerBg: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: '100%',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 18,
  },
  chipIcon: {
    width: 16,
    height: 16,
    tintColor: colors.accent[400],
  },
  chipLabel: {
    color: colors.accent[400],
    fontFamily: fontFamilies.semiBold,
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 24,
  },
  headline: {
    marginTop: 12,
    color: colors.neutral.primary,
    fontFamily: fontFamilies.medium,
    fontSize: 28,
    fontWeight: '500',
    lineHeight: 36,
    textAlign: 'center',
  },
  cloudStage: {
    flexGrow: 1,
    width: '100%',
    justifyContent: 'flex-start',
    paddingHorizontal: 18,
    paddingTop: 100,
  },
  cloudRow: {
    flexDirection: 'row',
    flexWrap: 'nowrap',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 3,
  },
  word: {
    textAlign: 'center',
  },
  empty: {
    color: colors.neutral.secondary,
    fontFamily: fontFamilies.medium,
    fontSize: 16,
    fontWeight: '500',
    lineHeight: 22,
    textAlign: 'center',
  },
});
