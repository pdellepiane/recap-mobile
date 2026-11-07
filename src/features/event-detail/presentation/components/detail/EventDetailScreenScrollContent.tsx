import { EventDetailTab, useEventDetailScreen } from '../../hooks/useEventDetailScreen';
import { EventDetailCreateChallengeSheet } from './EventDetailCreateChallengeSheet';
import { EventDetailScrollBody } from './EventDetailScrollBody';
import { EventDetailShareSheet } from './EventDetailShareSheet';
import { images } from '@/src/assets/images';
import type { Event } from '@/src/domain/entities';
import { EVENT_DETAIL_LIVE_REACTION_IMAGES } from '@/src/features/event-detail/data/eventDetailLiveReactions';
import { Button, colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { memo } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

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
  hostFaces: ReturnType<typeof useEventDetailScreen>['data']['hostFaces'];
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
  onAlbumPhotosExport: () => void;
  onAlbumLoadMore: () => void;
  createChallengeLabel: string;
  shareLabel: string;
  canEditEvent: boolean;
  hasEventSchedule: boolean;
  coverImageUrl?: string;
  onEditEventDetails: () => void;
  onEditEventHosts: () => void;
  onAddEventSchedule: () => void;
  onEditEventCover: () => void;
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
  hostFaces,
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
  onAlbumPhotosExport,
  onAlbumLoadMore,
  createChallengeLabel,
  shareLabel,
  canEditEvent,
  hasEventSchedule,
  coverImageUrl,
  onEditEventDetails,
  onEditEventHosts,
  onAddEventSchedule,
  onEditEventCover,
}: EventDetailScreenScrollContentProps) {
  return (
    <>
      <EventDetailScrollBody
        insetsTop={insetsTop}
        scrollBottomPadding={scrollBottomPadding}
        eventId={event.id}
        refreshing={isDetailRefreshing}
        onRefresh={onDetailRefresh}
        coverImageUrl={coverImageUrl}
        title={event.title}
        onBackPress={onBackPress}
        onProfileAvatarPress={onProfileAvatarPress}
        liveReactionImages={EVENT_DETAIL_LIVE_REACTION_IMAGES}
        activeTab={activeTab}
        onTabPress={onTabPress}
        countdownEndsAt={countdownEndsAt}
        eventDateIso={event.date}
        withTime={event.withTime}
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
        hostFaces={hostFaces}
        isOrganizer={isOrganizer}
        participantNamesLine={participantNamesLine}
        confirmedGuestsCount={organizerGuestList.listConfirmed}
        totalInvitedGuestsCount={organizerGuestList.listTotalInvited}
        onOpenParticipantsModal={onParticipantsModalOpen}
        onRecapPress={event.hasRecap ? onRecapPress : undefined}
        onShareEventPress={onSharePress}
        onAlbumPhotoLike={onAlbumPhotoLike}
        onAlbumPhotoPress={onAlbumPhotoPress}
        onAlbumPhotosExport={onAlbumPhotosExport}
        onAlbumLoadMore={onAlbumLoadMore}
        showChallengesPendingDot={showChallengesPendingDot}
        canEditEvent={canEditEvent}
        hasEventSchedule={hasEventSchedule}
        onEditEventDetails={onEditEventDetails}
        onEditEventHosts={onEditEventHosts}
        onAddEventSchedule={onAddEventSchedule}
        onEditEventCover={onEditEventCover}
      />
      {isOrganizerRoleKnown && isOrganizer && activeTab !== EventDetailTab.Album && (
        <View
          style={[
            styles.footer,
            {
              paddingBottom: Math.max(bottomInset, 12) + (Platform.OS === 'android' ? 24 : 0),
            },
          ]}
        >
          <Button
            title={shareLabel}
            onPress={onSharePress}
            accessibilityLabel={shareLabel}
            rightIconSource={images.common.share}
            rightIconStyle={styles.shareIcon}
            style={styles.share}
            textStyle={styles.shareText}
          />
          <Button
            title={createChallengeLabel}
            onPress={onCreateChallengeSheetOpen}
            accessibilityLabel={createChallengeLabel}
            rightIconSource={images.eventDetail.icons.createChallenge}
            rightIconStyle={styles.createChallengeIcon}
            style={styles.createChallenge}
            textStyle={styles.createChallengeText}
          />
        </View>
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
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 10,
    backgroundColor: colors.background.primary,
  },
  share: {
    flex: 1,
    height: 56,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: colors.accent[500],
    backgroundColor: 'transparent',
    paddingVertical: 0,
  },
  shareText: {
    color: colors.accent[500],
    fontFamily: fontFamilies.bold,
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 16,
  },
  shareIcon: {
    width: 18,
    height: 18,
    tintColor: colors.accent[500],
  },
  createChallenge: {
    flex: 1.15,
    height: 56,
    borderRadius: 16,
    paddingVertical: 0,
  },
  createChallengeText: {
    fontFamily: fontFamilies.bold,
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 16,
  },
  createChallengeIcon: {
    width: 18,
    height: 18,
  },
});
