import { EventRecapChallengeQuestionHeader } from './EventRecapChallengeQuestionHeader';
import { EventRecapChallengeSummaryRow } from './EventRecapChallengeSummaryRow';
import {
  recapChallengeOptionShares,
  type RecapChallengeClosedNoAnswer,
  type RecapChallengeClosedWithAnswer,
} from '@/src/features/event-detail/data/eventRecap';
import { useTranslation } from '@/src/i18n';
import { colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Props = {
  challenge: RecapChallengeClosedWithAnswer | RecapChallengeClosedNoAnswer;
  startDelayMs?: number;
};

const MAX_OPTIONS = 5;

/** Dark quiz answer summary — PREGUNTA card and one animated share bar per option. */
export function EventRecapChallengeSummaryStory({ challenge, startDelayMs = 0 }: Props) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const headline = challenge.question.trim() || challenge.title.trim();
  const shares = recapChallengeOptionShares(challenge).slice(0, MAX_OPTIONS);
  const compact = shares.length > 4;

  return (
    <View
      style={[styles.root, { paddingTop: insets.top + 98, paddingBottom: insets.bottom + 108 }]}
    >
      <EventRecapChallengeQuestionHeader headline={headline} />

      {shares.length === 0 ? (
        <Text style={styles.empty}>{t('recap.challengeNoAnswers')}</Text>
      ) : (
        <View style={[styles.options, compact ? styles.optionsCompact : null]}>
          {shares.map((share, index) => (
            <EventRecapChallengeSummaryRow
              key={share.id}
              share={share}
              index={index}
              startDelayMs={startDelayMs}
            />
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
    paddingHorizontal: 24,
  },
  options: {
    marginTop: 44,
    gap: 24,
  },
  optionsCompact: {
    marginTop: 28,
    gap: 14,
  },
  empty: {
    marginTop: 44,
    color: colors.neutral.secondary,
    fontFamily: fontFamilies.medium,
    fontSize: 16,
    fontWeight: '500',
    lineHeight: 22,
    textAlign: 'center',
  },
});
