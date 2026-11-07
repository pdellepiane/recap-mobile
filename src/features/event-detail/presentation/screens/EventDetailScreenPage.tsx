import { EventDetailAlbumFaceSearchProvider } from '../components/detail/EventDetailAlbumFaceSearchContext';
import { EventDetailAlbumFaceSearchOverlays } from '../components/detail/EventDetailAlbumFaceSearchOverlays';
import { EventDetailLiveReactionProvider } from '../components/detail/EventDetailLiveReactionContext';
import { EventDetailScreenScrollContent } from '../components/detail/EventDetailScreenScrollContent';
import { EventDetailTab, useEventDetailScreen } from '../hooks/useEventDetailScreen';
import { useTranslation } from '@/src/i18n';
import { useCoordinator } from '@/src/navigation/useCoordinator';
import { FloatingCameraFab, ScreenLoading, ScreenNotFoundFallback, colors } from '@/src/ui';
import { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

/** Hero back row padding below the top safe area. */
const HERO_TOP_PADDING = 8;
/** Scroll end spacer — room for the bottom create-challenge CTA. */
const SCROLL_BOTTOM_PADDING = 88;
/** Matches {@link FloatingCameraFab} / face-search FAB diameter. */
const EVENT_DETAIL_FAB_SIZE = 72;
const EVENT_DETAIL_FAB_STACK_GAP = 12;

type EventDetailScreenPageProps = {
  eventId: string;
  initialTab?: EventDetailTab;
  completedChallengeId?: string;
  completedPoints?: number;
  openChallengeId?: string;
  openAlbumPhotoId?: string;
};

export const EventDetailScreenPage = ({
  eventId,
  initialTab,
  completedChallengeId,
  completedPoints,
  openChallengeId,
  openAlbumPhotoId,
}: EventDetailScreenPageProps) => {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { goBackOrHome } = useCoordinator();
  const { data, handlers } = useEventDetailScreen({
    eventId,
    initialTab,
    completedChallengeId,
    completedPoints,
    openChallengeId,
    openAlbumPhotoId,
  });

  const {
    event,
    isLoading,
    isOrganizerRoleLoading,
    isOrganizerRoleKnown,
    isDetailRefreshing,
    activeTab,
    completedByChallengeId,
    countdownEndsAt,
    challenges,
    isChallengesLoaded,
    rankingRows,
    isRankingLoaded,
    albumPhotos,
    arePhotosLoaded,
    albumHasMore,
    isLoadingMoreAlbum,
    detailVisibleTabs,
    isShareSheetOpen,
    isCreateChallengeSheetOpen,
    isOrganizer,
    showChallengesPendingDot,
    hostsLine,
    hostFaces,
    organizerGuestList,
    goingGuests,
    guestsAttendingCount,
    guestsPendingCount,
    participantNamesLine,
    canEditEvent,
    hasEventSchedule,
    coverImageUrl,
    showCameraFab,
  } = data;

  const {
    setActiveTab,
    onDetailRefresh,
    onBackPress,
    onFabCameraPress,
    onChallengePress,
    onChallengeEdit,
    onChallengeDelete,
    onProfileAvatarPress,
    onParticipantsModalOpen,
    onRecapPress,
    onSharePress,
    onShareSheetClose,
    onShareConfirmPress,
    onCreateChallengeSheetOpen,
    onCreateChallengeSheetClose,
    onCreateQuizChallengeSelect,
    onCreatePhotoChallengeSelect,
    onAlbumPhotoLike,
    onAlbumPhotoPress,
    onAlbumPhotosExport,
    onAlbumLoadMore,
    onLiveReaction,
    onEditEventDetails,
    onEditEventHosts,
    onAddEventSchedule,
    onEditEventCover,
  } = handlers;

  const createChallengeLabel = useMemo(() => t('eventDetail.createChallenge'), [t]);
  const shareLabel = useMemo(() => t('eventDetail.shareSheetShareAction'), [t]);
  const scrollBottomPadding = activeTab === EventDetailTab.Album ? 0 : SCROLL_BOTTOM_PADDING;
  const cameraFabBottomOffset = isOrganizer ? scrollBottomPadding : 0;
  const showAlbumFaceSearch = Boolean(event?.hasFacialRecognition);
  const faceSearchFabBottomOffset = showCameraFab
    ? cameraFabBottomOffset + EVENT_DETAIL_FAB_SIZE + EVENT_DETAIL_FAB_STACK_GAP
    : cameraFabBottomOffset;

  if (isLoading || isOrganizerRoleLoading) {
    return <ScreenLoading />;
  }

  if (!event) {
    return <ScreenNotFoundFallback title={t('eventDetail.notFound')} onBackPress={goBackOrHome} />;
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <EventDetailLiveReactionProvider
        event={event}
        isOrganizer={isOrganizer}
        onLiveReaction={onLiveReaction}
      >
        <EventDetailAlbumFaceSearchProvider>
          <EventDetailScreenScrollContent
            event={event}
            insetsTop={HERO_TOP_PADDING}
            scrollBottomPadding={SCROLL_BOTTOM_PADDING + insets.bottom}
            bottomInset={insets.bottom}
            isDetailRefreshing={isDetailRefreshing}
            activeTab={activeTab}
            completedByChallengeId={completedByChallengeId}
            countdownEndsAt={countdownEndsAt}
            challenges={challenges}
            isChallengesLoaded={isChallengesLoaded}
            rankingRows={rankingRows}
            isRankingLoaded={isRankingLoaded}
            albumPhotos={albumPhotos}
            arePhotosLoaded={arePhotosLoaded}
            albumHasMore={albumHasMore}
            isLoadingMoreAlbum={isLoadingMoreAlbum}
            detailVisibleTabs={detailVisibleTabs}
            isOrganizerRoleKnown={isOrganizerRoleKnown}
            isOrganizer={isOrganizer}
            showChallengesPendingDot={showChallengesPendingDot}
            hostsLine={hostsLine}
            hostFaces={hostFaces}
            goingGuests={goingGuests}
            guestsAttendingCount={guestsAttendingCount}
            guestsPendingCount={guestsPendingCount}
            participantNamesLine={participantNamesLine}
            organizerGuestList={organizerGuestList}
            isShareSheetOpen={isShareSheetOpen}
            isCreateChallengeSheetOpen={isCreateChallengeSheetOpen}
            onDetailRefresh={onDetailRefresh}
            onBackPress={onBackPress}
            onTabPress={setActiveTab}
            onChallengePress={onChallengePress}
            onChallengeEdit={isOrganizerRoleKnown && isOrganizer ? onChallengeEdit : undefined}
            onChallengeDelete={isOrganizerRoleKnown && isOrganizer ? onChallengeDelete : undefined}
            onProfileAvatarPress={onProfileAvatarPress}
            onParticipantsModalOpen={onParticipantsModalOpen}
            onRecapPress={onRecapPress}
            onSharePress={onSharePress}
            onShareSheetClose={onShareSheetClose}
            onShareConfirmPress={onShareConfirmPress}
            onCreateChallengeSheetOpen={onCreateChallengeSheetOpen}
            onCreateChallengeSheetClose={onCreateChallengeSheetClose}
            onCreateQuizChallengeSelect={onCreateQuizChallengeSelect}
            onCreatePhotoChallengeSelect={onCreatePhotoChallengeSelect}
            onAlbumPhotoLike={onAlbumPhotoLike}
            onAlbumPhotoPress={onAlbumPhotoPress}
            onAlbumPhotosExport={onAlbumPhotosExport}
            onAlbumLoadMore={onAlbumLoadMore}
            createChallengeLabel={createChallengeLabel}
            shareLabel={shareLabel}
            canEditEvent={canEditEvent}
            hasEventSchedule={hasEventSchedule}
            coverImageUrl={coverImageUrl}
            onEditEventDetails={onEditEventDetails}
            onEditEventHosts={onEditEventHosts}
            onAddEventSchedule={onAddEventSchedule}
            onEditEventCover={onEditEventCover}
          />
          {showCameraFab ? (
            <FloatingCameraFab onPress={onFabCameraPress} bottomOffset={cameraFabBottomOffset} />
          ) : null}
          {showAlbumFaceSearch && activeTab === EventDetailTab.Album ? (
            <EventDetailAlbumFaceSearchOverlays bottomOffset={faceSearchFabBottomOffset} />
          ) : null}
        </EventDetailAlbumFaceSearchProvider>
      </EventDetailLiveReactionProvider>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background.primary,
    position: 'relative',
  },
});
