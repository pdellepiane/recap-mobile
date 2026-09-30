import {
  buildEventLiveActivityPayload,
  isEventEligibleForLiveActivity,
  liveActivityGuestCount,
  liveActivityStaleDateMs,
} from '../../data/eventLiveActivity';
import analytics from '@/src/core/analytics';
import { eventRepository } from '@/src/core/di/container';
import type { Event } from '@/src/domain/entities';
import { useTranslation } from '@/src/i18n';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Platform } from 'react-native';
import {
  areRecapLiveActivitiesEnabled,
  endRecapLiveActivity,
  startRecapLiveActivity,
} from 'recap-live-activity';

type Params = {
  event: Event | null;
};

/**
 * Starts a lock-screen Live Activity while the current event is live.
 * Dismisses it immediately when the live window (`datetime` + 24h) ends.
 */
export function useEventLiveActivity({ event }: Params) {
  const { t } = useTranslation();
  const eventId = event?.id ?? '';
  const [nowMs, setNowMs] = useState(Date.now());
  const isEligible = isEventEligibleForLiveActivity(event?.date, new Date(nowMs));
  const guestCount = liveActivityGuestCount(event);
  const startedEventIdRef = useRef<string | null>(null);

  const photoQuery = useQuery({
    queryKey: ['event', eventId, 'live-activity-photos'],
    queryFn: () => eventRepository.fetchEventMedia(eventId, { page: 1 }),
    enabled: Platform.OS === 'ios' && isEligible && Boolean(eventId),
    staleTime: 30_000,
  });

  const photoCount = photoQuery.data?.total ?? 0;

  useEffect(() => {
    if (!eventId || !event?.date) {
      return undefined;
    }
    const delay = liveActivityStaleDateMs(event.date) - Date.now();
    if (delay <= 0) {
      setNowMs(Date.now());
      return undefined;
    }
    const timeout = setTimeout(() => {
      setNowMs(Date.now());
    }, delay);
    return () => clearTimeout(timeout);
  }, [event?.date, eventId]);

  const payload = useMemo(() => {
    if (!event || !isEligible) {
      return null;
    }
    return buildEventLiveActivityPayload({
      event,
      guestCount,
      photoCount,
      t,
    });
  }, [event, guestCount, isEligible, photoCount, t]);

  useEffect(() => {
    if (Platform.OS !== 'ios' || !eventId) {
      return;
    }
    if (!isEligible) {
      startedEventIdRef.current = null;
      void endRecapLiveActivity(eventId);
      return;
    }
    if (!payload || !areRecapLiveActivitiesEnabled()) {
      return;
    }
    const isStart = startedEventIdRef.current !== eventId;
    void startRecapLiveActivity(payload).then((ok) => {
      if (!ok) {
        return;
      }
      startedEventIdRef.current = eventId;
      void analytics.trackEvent(
        isStart ? analytics.events.live_activity_started : analytics.events.live_activity_updated,
        {
          eventId,
          guestCount: payload.guestCount,
          photoCount: payload.photoCount,
          what: isStart ? 'live_activity_started' : 'live_activity_updated',
          why: 'event_live_lock_screen',
        },
      );
    });
  }, [eventId, isEligible, payload]);
}
