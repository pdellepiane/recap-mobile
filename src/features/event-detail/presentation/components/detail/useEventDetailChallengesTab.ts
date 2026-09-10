import type { EventChallenge } from '../../../data/eventChallenges';
import { EventType } from '@/src/core/api';
import { getEventType } from '@/src/features/home/presentation/utils/eventDisplay';
import { useTranslation } from '@/src/i18n';
import { useMemo } from 'react';

type Params = {
  challenges: EventChallenge[];
  isChallengesLoaded?: boolean;
  eventDateIso?: string;
  isOrganizer?: boolean;
};

export function useEventDetailChallengesTab({
  challenges,
  isChallengesLoaded = false,
  eventDateIso,
  isOrganizer = false,
}: Params) {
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

  const guestIntroText = useMemo(() => t('eventDetail.challengesGuestIntro'), [t]);

  return {
    eventType,
    isEventWithoutDateOrBeforeStart,
    sectionTitle,
    showHostEmpty,
    showInitialLoading,
    guestIntroText,
  };
}
