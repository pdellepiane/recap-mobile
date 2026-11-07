import type { EventChallenge } from '../../../data/eventChallenges';
import { EventChallengeListCard } from '../challenges/EventChallengeListCard';
import { EventDetailChallengesHostEmpty } from './EventDetailChallengesHostEmpty';
import { useEventDetailChallengesTab } from './useEventDetailChallengesTab';
import { EventType } from '@/src/core/api';
import { colors, Spinner } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

type Props = {
  challenges: EventChallenge[];
  onChallengePress?: (challenge: EventChallenge) => void;
  onChallengeEdit?: (challenge: EventChallenge) => void;
  onChallengeDelete?: (challenge: EventChallenge) => void;
  /** challengeId → points; persists across navigations (see `eventChallengesCompletionStore`). */
  completedByChallengeId: Record<string, number>;
  isChallengesLoaded?: boolean;
  eventDateIso?: string;
  isOrganizer?: boolean;
};

/**
 * Challenges tab: list of cards (quiz vs photo).
 */
export const EventDetailChallengesTab = memo(function EventDetailChallengesTab({
  challenges,
  onChallengePress,
  onChallengeEdit,
  onChallengeDelete,
  completedByChallengeId,
  isChallengesLoaded = false,
  eventDateIso,
  isOrganizer = false,
}: Props) {
  const {
    eventType,
    isEventWithoutDateOrBeforeStart,
    sectionTitle,
    showHostEmpty,
    showInitialLoading,
    guestIntroText,
  } = useEventDetailChallengesTab({
    challenges,
    isChallengesLoaded,
    eventDateIso,
    isOrganizer,
  });
  const isFinished = eventType === EventType.EventFinished;

  return (
    <>
      <Text style={styles.sectionTitle}>{sectionTitle}</Text>
      {!isEventWithoutDateOrBeforeStart && !isOrganizer && (
        <Text style={styles.intro}>{guestIntroText}</Text>
      )}
      {showInitialLoading && (
        <View style={styles.loadingInitial}>
          <Spinner />
        </View>
      )}
      {isEventWithoutDateOrBeforeStart && showHostEmpty && <EventDetailChallengesHostEmpty />}
      {!showInitialLoading &&
        challenges.map((challenge, index) => (
          <EventChallengeListCard
            key={challenge.id}
            challenge={challenge}
            listPosition={index + 1}
            completedByChallengeId={completedByChallengeId}
            onChallengePress={onChallengePress}
            onEditPress={isOrganizer ? onChallengeEdit : undefined}
            onDeletePress={isOrganizer ? onChallengeDelete : undefined}
            canSwipeToManage={Boolean(isOrganizer && onChallengeEdit && onChallengeDelete)}
            pressWhenCompleted={isFinished}
          />
        ))}
    </>
  );
});

const styles = StyleSheet.create({
  sectionTitle: {
    color: colors.neutral.primary,
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 24,
    fontFamily: fontFamilies.signikaSemiBold,
    marginBottom: 10,
  },
  intro: {
    color: colors.neutral.secondary,
    fontSize: 14,
    lineHeight: 20,
    fontFamily: fontFamilies.signikaLight,
    fontWeight: '300',
    marginBottom: 20,
  },
  empty: {
    color: colors.neutral.secondary,
    fontSize: 15,
    marginBottom: 12,
  },
  loadingInitial: {
    paddingVertical: 32,
    alignItems: 'center',
  },
});
