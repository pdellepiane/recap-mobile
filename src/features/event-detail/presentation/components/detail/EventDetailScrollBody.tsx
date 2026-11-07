import { EventDetailTab } from '../../hooks/useEventDetailScreen';
import { useEventDetailScrollBody } from '../../hooks/useEventDetailScrollBody';
import { EventDetailHero } from './EventDetailHero';
import { EventDetailTabsPanel } from './EventDetailTabsPanel';
import { AlbumPhoto } from '@/src/features/event-detail/data/eventAlbum';
import { EventChallenge } from '@/src/features/event-detail/data/eventChallenges';
import { type EventGuestListRow } from '@/src/features/event-detail/data/eventDetailDerived';
import { RankingRow } from '@/src/features/event-detail/data/eventRanking';
import { AppRefreshControl } from '@/src/ui';
import { memo } from 'react';
import type { ImageSourcePropType } from 'react-native';
import { StyleSheet, View } from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';

export type Props = {
  insetsTop: number;
  /** Bottom spacer inside the scroll (safe area + extra for FAB). */
  scrollBottomPadding: number;
  eventId: string;
  coverImageUrl?: string;
  title: string;
  onBackPress: () => void;
  onProfileAvatarPress: () => void;
  liveReactionImages: readonly [
    ImageSourcePropType,
    ImageSourcePropType,
    ImageSourcePropType,
    ImageSourcePropType,
  ];
  activeTab: EventDetailTab;
  onTabPress: (tab: EventDetailTab) => void;
  countdownEndsAt: Date;
  eventDateIso: string;
  withTime?: boolean;
  addressCity?: string;
  addressVenue?: string;
  mapQuery?: string | null;
  guestsAttendingCount?: number;
  guestsPendingCount?: number;
  goingGuests?: EventGuestListRow[];
  challenges: EventChallenge[];
  isChallengesLoaded: boolean;
  onChallengePress: (challenge: EventChallenge) => void | Promise<void>;
  onChallengeEdit?: (challenge: EventChallenge) => void;
  onChallengeDelete?: (challenge: EventChallenge) => void;
  completedByChallengeId: Record<string, number>;
  rankingRows: RankingRow[];
  isRankingLoaded: boolean;
  albumPhotos: AlbumPhoto[];
  arePhotosLoaded: boolean;
  albumHasMore?: boolean;
  isLoadingMoreAlbum?: boolean;
  /** Organizer (event in “My events”): distinct copy and empty states in Challenges. */
  visibleTabs?: readonly EventDetailTab[];
  /** Host names line from API / derived organizer copy. */
  hostsLine: string;
  hostFaces?: { id: string; name: string; avatarUrl?: string }[];
  /** Organizer (event in “My events”): distinct copy and empty states in Challenges. */
  isOrganizer: boolean;
  participantNamesLine?: string;
  confirmedGuestsCount?: number;
  totalInvitedGuestsCount?: number;
  onOpenParticipantsModal?: () => void;
  onRecapPress?: () => void;
  onShareEventPress?: () => void;
  refreshing?: boolean;
  onRefresh?: () => void;
  onAlbumPhotoLike?: (photoId: string) => void;
  onAlbumPhotoPress?: (photoId: string) => void;
  onAlbumPhotosExport?: () => void;
  onAlbumLoadMore?: () => void;
  showChallengesPendingDot?: boolean;
  canEditEvent?: boolean;
  hasEventSchedule?: boolean;
  onEditEventDetails?: () => void;
  onEditEventHosts?: () => void;
  onAddEventSchedule?: () => void;
  onEditEventCover?: () => void;
};

/**
 * Scrollable body: hero, tab strip, and active tab panel for the event detail screen.
 */
export const EventDetailScrollBody = memo(function EventDetailScrollBody({
  insetsTop,
  scrollBottomPadding,
  eventId,
  coverImageUrl,
  title,
  onBackPress,
  onProfileAvatarPress,
  liveReactionImages,
  activeTab,
  onTabPress,
  countdownEndsAt,
  eventDateIso,
  withTime,
  addressCity,
  addressVenue,
  mapQuery,
  guestsAttendingCount,
  guestsPendingCount,
  goingGuests,
  challenges,
  isChallengesLoaded,
  onChallengePress,
  onChallengeEdit,
  onChallengeDelete,
  completedByChallengeId,
  rankingRows,
  isRankingLoaded,
  albumPhotos,
  arePhotosLoaded,
  albumHasMore = false,
  isLoadingMoreAlbum = false,
  visibleTabs,
  hostsLine,
  hostFaces,
  isOrganizer,
  participantNamesLine,
  confirmedGuestsCount,
  totalInvitedGuestsCount,
  onOpenParticipantsModal,
  onRecapPress,
  onShareEventPress,
  refreshing = false,
  onRefresh,
  onAlbumPhotoLike,
  onAlbumPhotoPress,
  onAlbumPhotosExport,
  onAlbumLoadMore,
  showChallengesPendingDot = false,
  canEditEvent = false,
  hasEventSchedule = false,
  onEditEventDetails,
  onEditEventHosts,
  onAddEventSchedule,
  onEditEventCover,
}: Props) {
  const {
    onReactionPress,
    handleScroll,
    refreshControlProps,
    bottomSpacerStyle,
    isOrganizerAnSomeDayBeforeStartFlag,
  } = useEventDetailScrollBody({
    activeTab,
    albumHasMore,
    isLoadingMoreAlbum,
    onAlbumLoadMore,
    onRefresh,
    refreshing,
    scrollBottomPadding,
    eventDateIso,
    isOrganizer,
  });

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
      bounces
      alwaysBounceVertical
      overScrollMode="always"
      refreshControl={
        refreshControlProps ? <AppRefreshControl {...refreshControlProps} /> : undefined
      }
      onScroll={handleScroll}
      scrollEventThrottle={16}
    >
      <EventDetailHero
        insetsTop={insetsTop}
        coverImageUrl={coverImageUrl}
        eventDateIso={eventDateIso}
        title={title}
        onBackPress={onBackPress}
        onSharePress={onShareEventPress}
        onReactionPress={onReactionPress}
        onProfileAvatarPress={onProfileAvatarPress}
        liveReactionImages={liveReactionImages}
        isOrganizerAnSomeDayBeforeStartFlag={isOrganizerAnSomeDayBeforeStartFlag}
        participantNamesLine={isOrganizer ? participantNamesLine : undefined}
        confirmedGuestsCount={isOrganizer ? confirmedGuestsCount : undefined}
        totalInvitedGuestsCount={isOrganizer ? totalInvitedGuestsCount : undefined}
        onOpenGuestsModal={isOrganizer ? onOpenParticipantsModal : undefined}
        canEditEvent={canEditEvent}
        onEditCover={onEditEventCover}
      />

      <EventDetailTabsPanel
        activeTab={activeTab}
        onTabPress={onTabPress}
        visibleTabs={visibleTabs}
        showChallengesPendingDot={showChallengesPendingDot}
        countdownEndsAt={countdownEndsAt}
        eventDateIso={eventDateIso}
        withTime={withTime}
        addressCity={addressCity}
        addressVenue={addressVenue}
        mapQuery={mapQuery}
        hostsLine={hostsLine}
        hostFaces={hostFaces}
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
        isLoadingMoreAlbum={isLoadingMoreAlbum}
        eventId={eventId}
        isOrganizer={isOrganizer}
        onAlbumPhotoLike={onAlbumPhotoLike}
        onAlbumPhotoPress={onAlbumPhotoPress}
        onAlbumPhotosExport={onAlbumPhotosExport}
        onRecapPress={onRecapPress}
        canEditEvent={canEditEvent}
        hasEventSchedule={hasEventSchedule}
        onEditEventDetails={onEditEventDetails}
        onEditEventHosts={onEditEventHosts}
        onAddEventSchedule={onAddEventSchedule}
      />

      <View style={bottomSpacerStyle} />
    </ScrollView>
  );
});

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    zIndex: 0,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 80,
    flexGrow: 1,
  },
});
