import { EventDetailTab } from '../../../../navigation/eventDetailTabs';
import {
  canEditEventBeforeStart,
  countdownEndsAtForEvent,
  eventGuestListGoingRows,
  eventGuestsGoing,
  eventHostFaces,
  eventParticipantNamesLine,
  guestsPendingCountFromEvent,
  hostsLineForDetailView,
  isEventDetailCameraFabVisible,
  isOrganizerAnSomeDayBeforeStart,
  organizerGuestListCounts,
} from '../../data/eventDetailDerived';
import { useEventDetailRoute } from '../context/EventDetailRouteContext';
import { useEventDetailAlbum } from './useEventDetailAlbum';
import { useEventDetailChallenges } from './useEventDetailChallenges';
import { useEventDetailRanking } from './useEventDetailRanking';
import { useEventDetailShare } from './useEventDetailShare';
import { useEventDetailTabsAccess } from './useEventDetailTabsAccess';
import { useEventLiveActivity } from './useEventLiveActivity';
import { openWarmedEventRecap, warmEventRecap } from './warmEventRecap';
import { openWarmedEventStories, warmEventStories } from './warmEventStories';
import analytics from '@/src/core/analytics';
import { EventType } from '@/src/core/api';
import { eventRepository } from '@/src/core/di/container';
import { useAbortController } from '@/src/core/hooks/useAbortController';
import { isApiRequestError } from '@/src/core/http/ApiRequestError';
import { isAbortError } from '@/src/core/http/isAbortError';
import { queryClient } from '@/src/core/query/queryClient';
import type { Event } from '@/src/domain/entities';
import { useAuth } from '@/src/features/auth/presentation/context/AuthContext';
import type { EventDetailReactionPressPayload } from '@/src/features/event-detail/data/eventReactions';
import { parseEventApiDateMs } from '@/src/features/events/data/eventDateTime';
import { isDuringEventStartPlus24hWindow } from '@/src/features/home/presentation/components/utils/eventCalendar';
import { getEventType } from '@/src/features/home/presentation/utils/eventDisplay';
import { useTranslation } from '@/src/i18n';
import { useCoordinator } from '@/src/navigation/useCoordinator';
import {
  showShortUserMessage,
  useInvalidateRemoteImageCache,
  useRemoteImageCacheEpoch,
  type SpawnFloatingReaction,
} from '@/src/ui';
import { useFocusEffect } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from 'react';
import { Alert } from 'react-native';

export { EventDetailTab } from '../../../../navigation/eventDetailTabs';

type Params = {
  eventId: string;
  initialTab?: EventDetailTab;
  completedChallengeId?: string;
  completedPoints?: number;
  openChallengeId?: string;
  openAlbumPhotoId?: string;
};

const CHALLENGES_PENDING_DOT_DEBOUNCE_MS = 300;

export type EventDetailScreenData = {
  event: Event | null;
  isLoading: boolean;
  isOrganizerRoleLoading: boolean;
  isOrganizerRoleKnown: boolean;
  isDetailRefreshing: boolean;
  isOrganizer: boolean;
  activeTab: EventDetailTab;
  detailVisibleTabs: readonly EventDetailTab[];
  completedByChallengeId: Record<string, number>;
  challenges: ReturnType<typeof useEventDetailChallenges>['challenges'];
  isChallengesLoaded: ReturnType<typeof useEventDetailChallenges>['isChallengesLoaded'];
  rankingRows: ReturnType<typeof useEventDetailRanking>['rankingRows'];
  isRankingLoaded: ReturnType<typeof useEventDetailRanking>['isRankingLoaded'];
  albumPhotos: ReturnType<typeof useEventDetailAlbum>['albumPhotos'];
  arePhotosLoaded: ReturnType<typeof useEventDetailAlbum>['arePhotosLoaded'];
  albumHasMore: ReturnType<typeof useEventDetailAlbum>['albumHasMore'];
  isLoadingMoreAlbum: ReturnType<typeof useEventDetailAlbum>['isLoadingMoreAlbum'];
  countdownEndsAt: Date;
  goingGuests: ReturnType<typeof eventGuestListGoingRows>;
  guestsAttendingCount: number;
  guestsPendingCount: number | undefined;
  participantNamesLine: string;
  isPublicGuestListEnabled: boolean;
  isShareSheetOpen: boolean;
  isCreateChallengeSheetOpen: boolean;
  /** Retos tab dot from GET …/challenges/pending during ventana en vivo (inicio → +24h). */
  showChallengesPendingDot: boolean;
  /** Overview hosts line (anfitrión / invitado copy from `eventDetailDerived`). */
  hostsLine: string;
  hostFaces: ReturnType<typeof eventHostFaces>;
  organizerGuestList: { listConfirmed: number; listTotalInvited: number };
  /** Owner + event has not started (includes no date). */
  canEditEvent: boolean;
  hasEventSchedule: boolean;
  coverImageUrl?: string;
  showCameraFab: boolean;
};

export type EventDetailScreenHandlers = {
  setActiveTab: (tab: EventDetailTab) => void;
  setIsPublicGuestListEnabled: Dispatch<SetStateAction<boolean>>;
  onBackPress: () => void;
  onPullRefresh: () => Promise<void>;
  /** Stable wrapper for RefreshControl (`void` pull refresh). */
  onDetailRefresh: () => void;
  onFabCameraPress: () => void;
  onChallengePress: ReturnType<typeof useEventDetailChallenges>['onChallengePress'];
  onChallengeEdit?: ReturnType<typeof useEventDetailChallenges>['handlers']['onChallengeEdit'];
  onChallengeDelete?: ReturnType<typeof useEventDetailChallenges>['handlers']['onChallengeDelete'];
  onProfileAvatarPress: () => void;
  onParticipantsModalOpen: () => void;
  onRecapPress: () => void;
  onSharePress: () => void;
  onShareSheetClose: () => void;
  onShareConfirm: () => Promise<void>;
  /** Stable wrapper for share sheet confirm. */
  onShareConfirmPress: () => void;
  onCreateChallengeSheetOpen: () => void;
  onCreateChallengeSheetClose: () => void;
  onCreateQuizChallengeSelect: () => void;
  onCreatePhotoChallengeSelect: () => void;
  onAlbumPhotoLike: (photoId: string) => void;
  onAlbumPhotoPress: (photoId: string) => void;
  onAlbumPhotosExport: () => void;
  onAlbumLoadMore: () => void;
  onLiveReaction: (
    spawnAt: SpawnFloatingReaction,
    payload: EventDetailReactionPressPayload,
  ) => Promise<void>;
  onEditEventDetails: () => void;
  onEditEventHosts: () => void;
  onAddEventSchedule: () => void;
  onEditEventCover: () => void;
};

/**
 * Orchestrates event-detail screen state and handlers (back, navigation, modals).
 * Tabs, visibility, and guest tab access: {@link useEventDetailTabsAccess}.
 * Per-tab data: challenges, ranking, album hooks.
 * Wire → domain: `eventDomainMap` (`mapEventDetailDataToDomain`, `mapHomeEventApiItemToDomain`); calendar/reaction helpers in `eventDetailDerived.ts`.
 *
 * Return shape: **`data`** for render, **`handlers`** for `on*` / `set*` wiring (effects stay inside the hook only).
 */
export function useEventDetailScreen({
  eventId,
  initialTab,
  completedChallengeId,
  completedPoints,
  openChallengeId,
  openAlbumPhotoId,
}: Params): { data: EventDetailScreenData; handlers: EventDetailScreenHandlers } {
  // --- Setup
  const {
    goBack,
    goToEventStories,
    goToEventRecap,
    goToEventDetailCamera,
    goToEventChallengeQuizCreate,
    goToEventChallengePhotoCreate,
    goToEventDetailParticipants,
    goToEventDetailHosts,
    goToEditEventSchedule,
  } = useCoordinator();
  const { t } = useTranslation();
  const invalidateRemoteImageCache = useInvalidateRemoteImageCache();
  const mediaCacheEpoch = useRemoteImageCacheEpoch();
  const { session } = useAuth();
  const {
    event,
    isLoading,
    hasRemoteDetailLoaded,
    reload: reloadEventDetail,
    isPublicGuestListEnabled,
    setIsPublicGuestListEnabled,
    applyEvent,
  } = useEventDetailRoute();

  // --- Local UI state
  const [isDetailRefreshing, setIsDetailRefreshing] = useState(false);
  const [isCreateChallengeSheetOpen, setIsCreateChallengeSheetOpen] = useState(false);
  const [challengesPendingDot, setChallengesPendingDot] = useState(false);
  const [coverOverrideUri, setCoverOverrideUri] = useState<string | null>(null);

  useEffect(() => {
    setCoverOverrideUri(null);
  }, [eventId]);

  const { isShareSheetOpen, handlers: shareHandlers } = useEventDetailShare({ eventId, event });

  // --- Tabs & per-tab data hooks
  const {
    activeTab,
    setActiveTab,
    detailVisibleTabs,
    guestEventDayOrPastTabBlocked,
    isOrganizer,
    isOrganizerRoleLoading,
    isOrganizerRoleKnown,
  } = useEventDetailTabsAccess({
    eventId,
    event,
    initialTab,
    reloadEventDetail,
    hasRemoteDetailLoaded,
  });

  const {
    challenges,
    isChallengesLoaded,
    completedByChallengeIdForUi,
    refetchChallenges,
    handlers: challengeHandlers,
  } = useEventDetailChallenges({
    eventId,
    event,
    activeTab,
    guestEventDayOrPastTabBlocked,
    completedChallengeId,
    completedPoints,
    isOrganizer,
    openChallengeId,
  });

  const { rankingRows, isRankingLoaded, refetchRanking } = useEventDetailRanking({
    eventId,
    event,
    activeTab,
    guestEventDayOrPastTabBlocked,
  });

  const {
    albumPhotos,
    arePhotosLoaded,
    albumHasMore,
    isLoadingMoreAlbum,
    refetchAlbum,
    handlers: albumHandlers,
  } = useEventDetailAlbum({
    eventId,
    event,
    activeTab,
    authorName: session?.user.name,
    t,
    setActiveTab,
    openAlbumPhotoId,
    isOrganizer,
  });

  const pendingDotGenerationRef = useRef(0);
  const pendingDotDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const {
    beginRequest: beginPendingRequest,
    endRequest: endPendingRequest,
    abortAll: abortPending,
  } = useAbortController();

  const fetchChallengesPendingDot = useCallback(async () => {
    const generation = ++pendingDotGenerationRef.current;
    const controller = beginPendingRequest();
    const date = event?.date?.trim();
    if (!eventId || !date || Number.isNaN(Date.parse(date))) {
      if (generation === pendingDotGenerationRef.current) {
        setChallengesPendingDot(false);
      }
      endPendingRequest(controller);
      return;
    }
    if (!isDuringEventStartPlus24hWindow(date, new Date())) {
      if (generation === pendingDotGenerationRef.current) {
        setChallengesPendingDot(false);
      }
      endPendingRequest(controller);
      return;
    }
    try {
      const hasPending = await eventRepository.fetchEventChallengesPending(eventId, {
        signal: controller.signal,
      });
      if (generation !== pendingDotGenerationRef.current) {
        return;
      }
      setChallengesPendingDot(hasPending);
    } catch (e) {
      if (isAbortError(e)) {
        return;
      }
      if (generation === pendingDotGenerationRef.current) {
        setChallengesPendingDot(false);
      }
    } finally {
      endPendingRequest(controller);
    }
  }, [beginPendingRequest, endPendingRequest, event?.date, eventId]);

  const scheduleRefreshChallengesPendingDot = useCallback(() => {
    if (pendingDotDebounceRef.current !== null) {
      clearTimeout(pendingDotDebounceRef.current);
    }
    pendingDotDebounceRef.current = setTimeout(() => {
      pendingDotDebounceRef.current = null;
      void fetchChallengesPendingDot();
    }, CHALLENGES_PENDING_DOT_DEBOUNCE_MS);
  }, [fetchChallengesPendingDot]);

  useFocusEffect(
    useCallback(() => {
      scheduleRefreshChallengesPendingDot();
    }, [scheduleRefreshChallengesPendingDot]),
  );

  useEffect(() => {
    if (!completedChallengeId) {
      return;
    }
    scheduleRefreshChallengesPendingDot();
  }, [completedChallengeId, scheduleRefreshChallengesPendingDot]);

  useEffect(() => {
    scheduleRefreshChallengesPendingDot();
  }, [event?.id, event?.date, scheduleRefreshChallengesPendingDot]);

  useEffect(() => {
    return () => {
      if (pendingDotDebounceRef.current !== null) {
        clearTimeout(pendingDotDebounceRef.current);
        pendingDotDebounceRef.current = null;
      }
      pendingDotGenerationRef.current += 1;
      abortPending();
    };
  }, [abortPending]);

  // --- Derived data
  const countdownEndsAt = useMemo(() => countdownEndsAtForEvent(event), [event]);
  const goingGuests = useMemo(() => eventGuestListGoingRows(event), [event]);
  const guestsAttendingCount = useMemo(() => eventGuestsGoing(event).length, [event]);
  const guestsPendingCount = useMemo(() => guestsPendingCountFromEvent(event), [event]);
  const participantNamesLine = useMemo(() => eventParticipantNamesLine(event), [event]);
  const hostFaces = useMemo(() => eventHostFaces(event, session?.user), [event, session?.user]);
  const hostsLine = useMemo(() => {
    const userId = session?.user.id?.trim() ?? '';
    const others = hostFaces.filter((face) => face.id !== userId);
    const includesMe = userId.length > 0 && hostFaces.some((face) => face.id === userId);
    if (includesMe && others.length === 1) {
      return t('eventDetail.hostsYou', { name: others[0]?.name ?? '' });
    }
    if (includesMe && others.length === 0) {
      return t('eventDetail.hostsOnlyYou');
    }
    if (includesMe && others.length > 1) {
      return t('eventDetail.hostsYouMany', {
        names: others.map((face) => face.name).join(', '),
      });
    }
    return hostsLineForDetailView(event);
  }, [event, hostFaces, session?.user.id, t]);
  const organizerGuestList = useMemo(() => organizerGuestListCounts(event), [event]);
  const isEventLiveForCamera = useMemo(
    () => isEventDetailCameraFabVisible(event?.date, new Date()),
    [event?.date],
  );
  const canEditEvent = useMemo(
    () => canEditEventBeforeStart(event, session?.user.id),
    [event, session?.user.id],
  );
  const hasEventSchedule = useMemo(() => parseEventApiDateMs(event?.date) != null, [event?.date]);
  const coverImageUrl = coverOverrideUri ?? event?.coverImageUrl;

  useEventLiveActivity({ event });

  // --- Handlers
  const onBackPress = useCallback(() => {
    goBack();
  }, [goBack]);

  const onLiveReaction = useCallback(
    async (
      spawnAt: SpawnFloatingReaction,
      { reaction, source, center }: EventDetailReactionPressPayload,
    ) => {
      if (!event?.id) {
        return;
      }
      const ok = await eventRepository.postEventReaction(event.id, reaction);
      if (ok) {
        spawnAt(source, center.x, center.y);
        return;
      }
      showShortUserMessage(t('eventDetail.reactionError'));
    },
    [event?.id, t],
  );

  const onFabCameraPress = useCallback(() => {
    if (!eventId) {
      return;
    }
    // if (!isEventLiveForCamera) {
    //   Alert.alert(
    //     t('eventDetail.cameraOnlyWhenLiveTitle'),
    //     t('eventDetail.cameraOnlyWhenLiveMessage'),
    //     [{ text: t('common.ok') }],
    //   );
    //   return;
    // }
    void analytics.trackEvent(analytics.events.tap_event_detail_camera_fab, {
      eventId,
      tab: activeTab,
      isOrganizer,
      what: 'camera_fab_pressed',
      why: 'user_photo_upload',
    });
    const eventTitle = event?.title ?? '';
    goToEventDetailCamera(eventId, eventTitle);
  }, [
    activeTab,
    event?.title,
    eventId,
    goToEventDetailCamera,
    isEventLiveForCamera,
    isOrganizer,
    t,
  ]);

  const onTabPress = useCallback(
    (tab: EventDetailTab) => {
      void analytics.trackEvent(analytics.events.switch_event_detail_tab, {
        eventId,
        fromTab: activeTab,
        toTab: tab,
        isOrganizer,
        what: 'tab_switched',
        why: 'user_navigation',
      });
      setActiveTab(tab);
    },
    [activeTab, setActiveTab, eventId, isOrganizer],
  );

  const onPullRefresh = useCallback(async () => {
    void analytics.trackEvent(analytics.events.event_detail_refreshed, {
      eventId,
      tab: activeTab,
      isOrganizer,
    });
    setIsDetailRefreshing(true);
    try {
      if (!eventId) {
        return;
      }

      if (activeTab === EventDetailTab.Overview) {
        await invalidateRemoteImageCache();
        await reloadEventDetail({ silent: true });
        return;
      }

      if (activeTab === EventDetailTab.Album) {
        await refetchAlbum();
        return;
      }

      if (activeTab === EventDetailTab.Challenges) {
        await refetchChallenges();
        return;
      }

      if (activeTab === EventDetailTab.Ranking) {
        await refetchRanking();
        return;
      }
    } finally {
      scheduleRefreshChallengesPendingDot();
      setIsDetailRefreshing(false);
    }
  }, [
    activeTab,
    eventId,
    invalidateRemoteImageCache,
    isOrganizer,
    reloadEventDetail,
    refetchAlbum,
    refetchChallenges,
    refetchRanking,
    scheduleRefreshChallengesPendingDot,
  ]);

  const showStoriesEntry = Boolean(
    event &&
    isOrganizerRoleKnown &&
    !canEditEvent &&
    !isOrganizerAnSomeDayBeforeStart(event.date, isOrganizer, new Date()),
  );

  useEffect(() => {
    if (!eventId || !showStoriesEntry) {
      return undefined;
    }
    void warmEventStories(eventId, mediaCacheEpoch);
    return undefined;
  }, [eventId, mediaCacheEpoch, showStoriesEntry]);

  const onProfileAvatarPress = useCallback(() => {
    void openWarmedEventStories(eventId, mediaCacheEpoch, goToEventStories);
  }, [eventId, goToEventStories, mediaCacheEpoch]);

  useEffect(() => {
    if (
      !eventId ||
      event?.hasRecap !== true ||
      getEventType(event?.date) !== EventType.EventFinished
    ) {
      return undefined;
    }
    void warmEventRecap(eventId, mediaCacheEpoch);
    return undefined;
  }, [event?.date, event?.hasRecap, eventId, mediaCacheEpoch]);

  const onRecapPress = useCallback(() => {
    if (event?.hasRecap !== true) {
      return;
    }
    void openWarmedEventRecap(eventId, mediaCacheEpoch, goToEventRecap);
  }, [event?.hasRecap, eventId, goToEventRecap, mediaCacheEpoch]);

  const onDetailRefresh = useCallback(() => {
    void onPullRefresh();
  }, [onPullRefresh]);

  const onCreateChallengeSheetOpen = useCallback(() => {
    void analytics.trackEvent(analytics.events.open_create_challenge_sheet, {
      eventId,
      isOrganizer,
      what: 'create_challenge_sheet_opened',
      why: 'user_challenge_creation',
    });
    void analytics.trackEvent(analytics.events.modal_opened, {
      eventId,
      isOrganizer,
      what: 'create_challenge_modal_opened',
      why: 'user_challenge_creation',
    });
    setIsCreateChallengeSheetOpen(true);
  }, [eventId, isOrganizer]);

  const onCreateChallengeSheetClose = useCallback(() => {
    void analytics.trackEvent(analytics.events.tap_close_modal, {
      eventId,
      isOrganizer,
      what: 'create_challenge_modal_close_button',
      why: 'user_dismiss',
    });
    void analytics.trackEvent(analytics.events.modal_closed, {
      eventId,
      isOrganizer,
      what: 'create_challenge_modal_closed',
      why: 'user_action',
    });
    setIsCreateChallengeSheetOpen(false);
  }, [eventId, isOrganizer]);

  const onCreateQuizChallengeSelect = useCallback(() => {
    setIsCreateChallengeSheetOpen(false);
    if (!eventId) {
      return;
    }
    goToEventChallengeQuizCreate(eventId);
  }, [eventId, goToEventChallengeQuizCreate]);

  const onCreatePhotoChallengeSelect = useCallback(() => {
    setIsCreateChallengeSheetOpen(false);
    if (!eventId) {
      return;
    }
    goToEventChallengePhotoCreate(eventId);
  }, [eventId, goToEventChallengePhotoCreate]);

  const onParticipantsModalOpen = useCallback(() => {
    if (!eventId) {
      return;
    }
    void analytics.trackEvent(analytics.events.tap_open_guests, {
      eventId,
      isOrganizer,
      what: 'guests_modal_opened',
      why: 'user_curiosity',
    });
    goToEventDetailParticipants(eventId);
  }, [eventId, isOrganizer, goToEventDetailParticipants]);

  const onEditEventDetails = useCallback(() => {
    if (!eventId || !canEditEvent) {
      return;
    }
    goToEditEventSchedule('details', eventId);
  }, [canEditEvent, eventId, goToEditEventSchedule]);

  const onEditEventHosts = useCallback(() => {
    if (!eventId || !canEditEvent) {
      return;
    }
    goToEventDetailHosts(eventId);
  }, [canEditEvent, eventId, goToEventDetailHosts]);

  const onAddEventSchedule = useCallback(() => {
    if (!eventId || !canEditEvent) {
      return;
    }
    goToEditEventSchedule('time', eventId);
  }, [canEditEvent, eventId, goToEditEventSchedule]);

  const onEditEventCover = useCallback(() => {
    if (!canEditEvent || !eventId) {
      return;
    }
    void (async () => {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(t('createEvent.photoPermissionTitle'), t('createEvent.photoPermissionBody'));
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [16, 9],
        quality: 0.9,
      });
      const uri = result.canceled ? null : result.assets[0]?.uri;
      if (!uri) {
        return;
      }
      setCoverOverrideUri(uri);
      void analytics.trackEvent(analytics.events.tap_add_photo, {
        eventId,
        what: 'event_detail_cover_picked',
        why: 'user_edit_event',
      });
      try {
        const updated = await eventRepository.updateEventCover(eventId, uri);
        if (!updated) {
          setCoverOverrideUri(null);
          showShortUserMessage(t('eventDetail.updateFailed'));
          return;
        }
        applyEvent(updated);
        setCoverOverrideUri(null);
        void queryClient.invalidateQueries({ queryKey: ['homeFeed'] });
        void invalidateRemoteImageCache();
        void analytics.trackEvent(analytics.events.event_updated, {
          eventId,
          what: 'event_cover_patched',
          why: 'user_edit_event',
        });
      } catch (error) {
        setCoverOverrideUri(null);
        showShortUserMessage(
          isApiRequestError(error) ? error.message : t('eventDetail.updateFailed'),
        );
      }
    })();
  }, [applyEvent, canEditEvent, eventId, invalidateRemoteImageCache, t]);

  const data: EventDetailScreenData = {
    event,
    isLoading,
    isOrganizerRoleLoading,
    isOrganizerRoleKnown,
    isDetailRefreshing,
    isOrganizer,
    activeTab,
    detailVisibleTabs,
    completedByChallengeId: completedByChallengeIdForUi,
    challenges,
    isChallengesLoaded,
    rankingRows,
    isRankingLoaded,
    albumPhotos,
    arePhotosLoaded,
    albumHasMore,
    isLoadingMoreAlbum,
    countdownEndsAt,
    goingGuests,
    guestsAttendingCount,
    guestsPendingCount,
    participantNamesLine,
    isPublicGuestListEnabled,
    isShareSheetOpen,
    isCreateChallengeSheetOpen,
    showChallengesPendingDot: challengesPendingDot,
    hostsLine,
    hostFaces,
    organizerGuestList,
    canEditEvent,
    hasEventSchedule,
    coverImageUrl,
    showCameraFab: isEventLiveForCamera,
  };

  const handlers: EventDetailScreenHandlers = {
    setActiveTab: onTabPress,
    setIsPublicGuestListEnabled,
    onBackPress,
    onPullRefresh,
    onDetailRefresh,
    onFabCameraPress,
    ...challengeHandlers,
    onProfileAvatarPress,
    onParticipantsModalOpen,
    onRecapPress,
    ...shareHandlers,
    onCreateChallengeSheetOpen,
    onCreateChallengeSheetClose,
    onCreateQuizChallengeSelect,
    onCreatePhotoChallengeSelect,
    ...albumHandlers,
    onLiveReaction,
    onEditEventDetails,
    onEditEventHosts,
    onAddEventSchedule,
    onEditEventCover,
  };

  return { data, handlers };
}
