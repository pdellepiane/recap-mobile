import { EventDetailTab } from '../../hooks/useEventDetailScreen';
import { EventDetailAlbumTab } from './EventDetailAlbumTab';
import { EventDetailChallengesTab } from './EventDetailChallengesTab';
import { EventDetailOverviewTab } from './EventDetailOverviewTab';
import { EventDetailRankingTab } from './EventDetailRankingTab';
import { EventDetailRecapBanner } from './EventDetailRecapBanner';
import { EventDetailTabs } from './EventDetailTabs';
import { EventType } from '@/src/core/api';
import type { AlbumPhoto } from '@/src/features/event-detail/data/eventAlbum';
import type { EventChallenge } from '@/src/features/event-detail/data/eventChallenges';
import type { EventGuestListRow } from '@/src/features/event-detail/data/eventDetailDerived';
import type { RankingRow } from '@/src/features/event-detail/data/eventRanking';
import { getEventType } from '@/src/features/home/presentation/utils/eventDisplay';
import { useTranslation } from '@/src/i18n';
import { colors } from '@/src/ui';
import { memo, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

type Props = {
  activeTab: EventDetailTab;
  onTabPress: (tab: EventDetailTab) => void;
  visibleTabs?: readonly EventDetailTab[];
  showChallengesPendingDot?: boolean;
  countdownEndsAt: Date;
  eventDateIso: string;
  withTime?: boolean;
  addressCity?: string;
  addressVenue?: string;
  mapQuery?: string | null;
  hostsLine: string;
  hostFaces?: { id: string; name: string; avatarUrl?: string }[];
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
  isLoadingMoreAlbum: boolean;
  eventId: string;
  isOrganizer: boolean;
  onAlbumPhotoLike?: (photoId: string) => void;
  onAlbumPhotoPress?: (photoId: string) => void;
  onAlbumPhotosExport?: () => void;
  onRecapPress?: () => void;
  canEditEvent?: boolean;
  hasEventSchedule?: boolean;
  onEditEventDetails?: () => void;
  onEditEventHosts?: () => void;
  onAddEventSchedule?: () => void;
};

export const EventDetailTabsPanel = memo(function EventDetailTabsPanel({
  activeTab,
  onTabPress,
  visibleTabs,
  showChallengesPendingDot = false,
  countdownEndsAt,
  eventDateIso,
  withTime,
  addressCity,
  addressVenue,
  mapQuery,
  hostsLine,
  hostFaces,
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
  isLoadingMoreAlbum,
  eventId,
  isOrganizer,
  onAlbumPhotoLike,
  onAlbumPhotoPress,
  onAlbumPhotosExport,
  onRecapPress,
  canEditEvent = false,
  hasEventSchedule = false,
  onEditEventDetails,
  onEditEventHosts,
  onAddEventSchedule,
}: Props) {
  const { t } = useTranslation();
  const isFinished = useMemo(
    () => getEventType(eventDateIso) === EventType.EventFinished,
    [eventDateIso],
  );

  return (
    <>
      <EventDetailTabs
        activeTab={activeTab}
        onTabPress={onTabPress}
        visibleTabs={visibleTabs}
        showChallengesPendingDot={showChallengesPendingDot}
      />
      {isFinished && onRecapPress ? <EventDetailRecapBanner onPress={onRecapPress} /> : null}

      {activeTab === EventDetailTab.Overview ? (
        <EventDetailOverviewTab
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
          canEditEvent={canEditEvent}
          hasEventSchedule={hasEventSchedule}
          onEditDetails={onEditEventDetails}
          onEditHosts={onEditEventHosts}
          onAddSchedule={onAddEventSchedule}
        />
      ) : activeTab === EventDetailTab.Challenges ? (
        <EventDetailChallengesTab
          challenges={challenges}
          isChallengesLoaded={isChallengesLoaded}
          onChallengePress={onChallengePress}
          onChallengeEdit={isOrganizer ? onChallengeEdit : undefined}
          onChallengeDelete={isOrganizer ? onChallengeDelete : undefined}
          completedByChallengeId={completedByChallengeId}
          isOrganizer={isOrganizer}
          eventDateIso={eventDateIso}
        />
      ) : activeTab === EventDetailTab.Ranking ? (
        <EventDetailRankingTab
          rows={rankingRows}
          isRankingLoaded={isRankingLoaded}
          eventDateIso={eventDateIso}
          isOrganizer={isOrganizer}
        />
      ) : activeTab === EventDetailTab.Album ? (
        <EventDetailAlbumTab
          eventId={eventId}
          photos={albumPhotos}
          arePhotosLoaded={arePhotosLoaded}
          isLoadingMore={isLoadingMoreAlbum}
          isOrganizer={isOrganizer}
          onAlbumPhotoLike={onAlbumPhotoLike}
          onAlbumPhotoPress={onAlbumPhotoPress}
          onAlbumPhotosExport={onAlbumPhotosExport}
        />
      ) : (
        <View style={styles.tabPlaceholder}>
          <Text style={styles.tabPlaceholderText}>{t('eventDetail.tabPlaceholder')}</Text>
        </View>
      )}
    </>
  );
});

const styles = StyleSheet.create({
  tabPlaceholder: {
    minHeight: 120,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabPlaceholderText: {
    color: colors.neutral.secondary,
    fontSize: 15,
  },
});
