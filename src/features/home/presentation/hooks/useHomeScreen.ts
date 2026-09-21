import { firstNameFromDisplayName } from '../utils/eventDisplay';
import { useHomeFeed } from './useHomeFeed';
import { useHomeJoinEvent } from './useHomeJoinEvent';
import analytics from '@/src/core/analytics';
import { EventType } from '@/src/core/api/types';
import { useAuth } from '@/src/features/auth/presentation/context/AuthContext';
import { warmEventRecap } from '@/src/features/event-detail/presentation/hooks/warmEventRecap';
import { useCoordinator } from '@/src/navigation/useCoordinator';
import { useInvalidateRemoteImageCache, useRemoteImageCacheEpoch } from '@/src/ui';
import { useFocusEffect } from '@react-navigation/native';
import * as Linking from 'expo-linking';
import { useCallback, useEffect, useRef } from 'react';

const SIN_ENVOLTURAS_MARKETING_URL = 'https://sinenvolturas.com/evento/crear/tipo';

/**
 * Home screen orchestration: feed data + event navigation handlers.
 */
export function useHomeScreen() {
  const { session, refreshUser } = useAuth();
  const { goToEventDetail, goToEventRecap } = useCoordinator();
  const {
    isJoinEventSheetOpen,
    onOpenJoinEvent,
    onJoinEventSheetClose,
    onJoinEventScanQrPress,
    onJoinEventEnterCodePress,
  } = useHomeJoinEvent();
  const invalidateRemoteImageCache = useInvalidateRemoteImageCache();
  const mediaCacheEpoch = useRemoteImageCacheEpoch();
  const {
    banners,
    myEvents,
    plans,
    pastEvents,
    hostedEventIds,
    hasEvents,
    isLoading,
    isRefreshing,
    reload: reloadFeed,
  } = useHomeFeed();
  const skipNextFocusReload = useRef(true);

  const handleRefresh = useCallback(async () => {
    try {
      await Promise.all([invalidateRemoteImageCache(), reloadFeed(), refreshUser()]);
    } catch (error) {
      console.error('Error refreshing home screen:', error);
    }
  }, [invalidateRemoteImageCache, reloadFeed, refreshUser]);

  /** Reload when Eventos tab is opened again (e.g. after deeplink → event → back). */
  useFocusEffect(
    useCallback(() => {
      if (skipNextFocusReload.current) {
        skipNextFocusReload.current = false;
        return;
      }
      void reloadFeed();
    }, [reloadFeed]),
  );

  const displayName = session ? firstNameFromDisplayName(session.user.name) : '';

  useEffect(() => {
    banners.forEach((item) => {
      if (item.banner_type === EventType.EventFinished) {
        void warmEventRecap(String(item.id), mediaCacheEpoch);
      }
    });
  }, [banners, mediaCacheEpoch]);

  const handleOpenEvent = useCallback(
    (id: string) => {
      void analytics.trackEvent(analytics.events.tap_open_event, {
        what: 'event_card_tapped',
        why: 'user_navigation',
      });
      goToEventDetail(id);
    },
    [goToEventDetail],
  );

  const handleSlidePress = useCallback(
    (index: number) => {
      const item = banners[index];
      if (!item) {
        return;
      }
      if (item.banner_type === EventType.NoEvent) {
        void Linking.openURL(SIN_ENVOLTURAS_MARKETING_URL);
        return;
      }
      const eventId = String(item.id);
      // if (item.banner_type === EventType.EventFinished) {
      //   void analytics.trackEvent(analytics.events.tap_open_event, {
      //     what: 'finished_banner_recap_tapped',
      //     why: 'user_navigation',
      //   });
      //   void openWarmedEventRecap(eventId, mediaCacheEpoch, goToEventRecap);
      //   return;
      // }
      handleOpenEvent(eventId);
    },
    [banners, goToEventRecap, handleOpenEvent, mediaCacheEpoch],
  );

  return {
    displayName,
    banners,
    myEvents,
    plans,
    pastEvents,
    hostedEventIds,
    hasEvents,
    isLoading,
    isRefreshing,
    handleRefresh,
    handleOpenEvent,
    handleSlidePress,
    handleOpenJoinEvent: onOpenJoinEvent,
    isJoinEventSheetOpen,
    onJoinEventSheetClose,
    onJoinEventScanQrPress,
    onJoinEventEnterCodePress,
  };
}
