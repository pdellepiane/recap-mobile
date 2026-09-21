import { EventDetailTab, useEventDetailScreen } from '../../hooks/useEventDetailScreen';
import { EventDetailCreateChallengeSheet } from './EventDetailCreateChallengeSheet';
import { EventDetailScrollBody } from './EventDetailScrollBody';
import { EventDetailShareSheet } from './EventDetailShareSheet';
import { images } from '@/src/assets/images';
import type { Event } from '@/src/domain/entities';
import { EVENT_DETAIL_LIVE_REACTION_IMAGES } from '@/src/features/event-detail/data/eventDetailLiveReactions';
import { Button } from '@/src/ui';
import { memo } from 'react';
import { Platform, StyleSheet } from 'react-native';

export type EventDetailScreenScrollContentProps = {
  event: Event;
  insetsTop: number;
  scrollBottomPadding: number;
  /** System nav / home-indicator inset for absolute bottom CTAs. */
  bottomInset: number;
  isDetailRefreshing: boolean;
  activeTab: EventDetailTab;
  completedByChallengeId: Record<string, number>;
  countdownEndsAt: Date;
  challenges: ReturnType<typeof useEventDetailScreen>['data']['challenges'];
  isChallengesLoaded: boolean;
  rankingRows: ReturnType<typeof useEventDetailScreen>['data']['rankingRows'];
  isRankingLoaded: boolean;
  albumPhotos: ReturnType<typeof useEventDetailScreen>['data']['albumPhotos'];
  arePhotosLoaded: boolean;
  albumHasMore: boolean;
  isLoadingMoreAlbum: boolean;
  detailVisibleTabs: readonly EventDetailTab[];
  isOrganizerRoleKnown: boolean;
  isOrganizer: boolean;
  showChallengesPendingDot: boolean;
  hostsLine: string;
  goingGuests: ReturnType<typeof useEventDetailScreen>['data']['goingGuests'];
  guestsAttendingCount: number;
  guestsPendingCount: number | undefined;
  participantNamesLine: string;
  organizerGuestList: ReturnType<typeof useEventDetailScreen>['data']['organizerGuestList'];
  isShareSheetOpen: boolean;
  isCreateChallengeSheetOpen: boolean;
  onDetailRefresh: () => void;
  onBackPress: () => void;
  onTabPress: (tab: EventDetailTab) => void;
  onChallengePress: ReturnType<typeof useEventDetailScreen>['handlers']['onChallengePress'];
  onChallengeEdit?: ReturnType<typeof useEventDetailScreen>['handlers']['onChallengeEdit'];
  onChallengeDelete?: ReturnType<typeof useEventDetailScreen>['handlers']['onChallengeDelete'];
  onProfileAvatarPress: () => void;
  onParticipantsModalOpen: () => void;
  onRecapPress: () => void;
  onSharePress: () => void;
  onShareSheetClose: () => void;
  onShareConfirmPress: () => void;
  onCreateChallengeSheetOpen: () => void;
  onCreateChallengeSheetClose: () => void;
  onCreateQuizChallengeSelect: () => void;
  onCreatePhotoChallengeSelect: () => void;
  onAlbumPhotoLike: (photoId: string) => void;
  onAlbumPhotoPress: (photoId: string) => void;
  onAlbumLoadMore: () => void;
  createChallengeLabel: string;
};

export const EventDetailScreenScrollContent = memo(function EventDetailScreenScrollContent({
  event,
  insetsTop,
  scrollBottomPadding,
  bottomInset,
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
  isOrganizerRoleKnown,
  isOrganizer,
  showChallengesPendingDot,
  hostsLine,
  goingGuests,
  guestsAttendingCount,
  guestsPendingCount,
  participantNamesLine,
  organizerGuestList,
  isShareSheetOpen,
  isCreateChallengeSheetOpen,
  onDetailRefresh,
  onBackPress,
  onTabPress,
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
  onAlbumLoadMore,
  createChallengeLabel,
}: EventDetailScreenScrollContentProps) {
  return (
    <>
      <EventDetailScrollBody
        insetsTop={insetsTop}
        scrollBottomPadding={scrollBottomPadding}
        eventId={event.id}
        refreshing={isDetailRefreshing}
        onRefresh={onDetailRefresh}
        coverImageUrl={event.coverImageUrl}
        title={event.title}
        onBackPress={onBackPress}
        onProfileAvatarPress={onProfileAvatarPress}
        liveReactionImages={EVENT_DETAIL_LIVE_REACTION_IMAGES}
        activeTab={activeTab}
        onTabPress={onTabPress}
        countdownEndsAt={countdownEndsAt}
        eventDateIso={event.date}
        addressCity={event.city}
        addressVenue={event.venue}
        mapQuery={event.location}
        guestsAttendingCount={guestsAttendingCount}
        guestsPendingCount={guestsPendingCount}
        goingGuests={goingGuests}
        challenges={challenges}
        isChallengesLoaded={isChallengesLoaded}
        onChallengePress={onChallengePress}
        onChallengeEdit={onChallengeEdit}
        onChallengeDelete={onChallengeDelete}
        completedByChallengeId={completedByChallengeId}
        rankingRows={rankingRows}
        isRankingLoaded={isRankingLoaded}
        albumPhotos={albumPhotos}
        arePhotosLoaded={arePhotosLoaded}
        albumHasMore={albumHasMore}
        isLoadingMoreAlbum={isLoadingMoreAlbum}
        visibleTabs={detailVisibleTabs}
        hostsLine={hostsLine}
        isOrganizer={isOrganizer}
        participantNamesLine={participantNamesLine}
        confirmedGuestsCount={organizerGuestList.listConfirmed}
        totalInvitedGuestsCount={organizerGuestList.listTotalInvited}
        onOpenParticipantsModal={onParticipantsModalOpen}
        onRecapPress={onRecapPress}
        onShareEventPress={onSharePress}
        onAlbumPhotoLike={onAlbumPhotoLike}
        onAlbumPhotoPress={onAlbumPhotoPress}
        onAlbumLoadMore={onAlbumLoadMore}
        showChallengesPendingDot={showChallengesPendingDot}
      />
      {isOrganizerRoleKnown && isOrganizer && activeTab !== EventDetailTab.Album && (
        <Button
          title={createChallengeLabel}
          onPress={onCreateChallengeSheetOpen}
          accessibilityLabel={createChallengeLabel}
          rightIconSource={images.eventDetail.icons.createChallenge}
          rightIconStyle={styles.createChallengeFabIcon}
          style={[
            styles.createChallengeFab,
            { bottom: bottomInset + (Platform.OS === 'android' ? 24 : 0) },
          ]}
        />
      )}
      <EventDetailCreateChallengeSheet
        visible={isCreateChallengeSheetOpen}
        onClose={onCreateChallengeSheetClose}
        onSelectQuiz={onCreateQuizChallengeSelect}
        onSelectPhoto={onCreatePhotoChallengeSelect}
      />
      <EventDetailShareSheet
        visible={isShareSheetOpen}
        shareUrl={event.shareUrl}
        onClose={onShareSheetClose}
        onShare={onShareConfirmPress}
      />
    </>
  );
});

const styles = StyleSheet.create({
  createChallengeFab: {
    position: 'absolute',
    left: 20,
    right: 20,
  },
  createChallengeFabIcon: {
    width: 22,
    height: 22,
  },
});
