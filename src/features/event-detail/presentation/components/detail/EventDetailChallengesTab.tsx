import type { EventChallenge } from '../../../data/eventChallenges';
import { EventChallengeListCard } from '../challenges/EventChallengeListCard';
import { EventDetailChallengesHostEmpty } from './EventDetailChallengesHostEmpty';
import { EventType } from '@/src/core/api';
import { getEventType } from '@/src/features/home/presentation/utils/eventDisplay';
import { useTranslation } from '@/src/i18n';
import { colors, Spinner } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { memo, useMemo } from 'react';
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
  const { t } = useTranslation();
  const eventType = useMemo(() => getEventType(eventDateIso), [eventDateIso]);
  const isEventWithoutDateOrBeforeStart = useMemo(
    () => eventType === EventType.EventToStart || eventType === EventType.EventWithoutDate,
    [eventType],
  );
  const sectionTitle = useMemo(
    () =>
      isOrganizer
        ? t('eventDetail.challengesSectionHost')
        : t('eventDetail.challengesSectionGuest'),
    [isOrganizer, t],
  );
  const showHostEmpty = useMemo(
    () => isOrganizer && isChallengesLoaded && challenges.length === 0,
    [challenges.length, isChallengesLoaded, isOrganizer],
  );
  const showInitialLoading = !isChallengesLoaded && challenges.length === 0;

  return (
    <>
      <Text style={styles.sectionTitle}>{sectionTitle}</Text>
      {!isEventWithoutDateOrBeforeStart && !isOrganizer && (
        <Text style={styles.intro}>{t('eventDetail.challengesGuestIntro')}</Text>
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
