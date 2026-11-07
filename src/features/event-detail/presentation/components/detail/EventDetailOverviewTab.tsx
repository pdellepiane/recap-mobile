import type { MapAppId } from '../../../data/mapApps';
import { useMapAppPicker } from '../../hooks/useMapAppPicker';
import { EventDetailMapAppPickerSheet } from './EventDetailMapAppPickerSheet';
import { EventDetailOverviewAddressCard } from './EventDetailOverviewAddressCard';
import { EventDetailOverviewCreatorsRow } from './EventDetailOverviewCreatorsRow';
import { EventDetailOverviewDateCard } from './EventDetailOverviewDateCard';
import { EventDetailOverviewGuestsSummaryCard } from './EventDetailOverviewGuestsSummaryCard';
import { images } from '@/src/assets/images';
import {
  isEventDetailBeforeStartCountdownVisible,
  type EventGuestListRow,
  type EventHostFace,
} from '@/src/features/event-detail/data/eventDetailDerived';
import { useTranslation } from '@/src/i18n';
import { Button, colors, CountdownTimer } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { memo, useCallback, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

type Props = {
  countdownEndsAt: Date;
  /** Event `datetime` ISO from API. */
  eventDateIso?: string | null;
  withTime?: boolean;
  addressCity?: string;
  addressVenue?: string;
  /** Merged address for opening maps. */
  mapQuery?: string | null;
  /** GET /api/events/:id — hosts line from API (see `Event.hostsLine` / derived organizer copy). */
  hostsLine: string;
  hostFaces?: EventHostFace[];
  /**
   * TODO(backend): Ensure detail payload always includes attending + invited counts for this card.
   */
  guestsAttendingCount?: number;
  guestsPendingCount?: number;
  /** TODO(backend): Full RSVP list on overview when API exposes it beyond `goingGuests`. */
  goingGuests?: EventGuestListRow[];
  canEditEvent?: boolean;
  hasEventSchedule?: boolean;
  onEditDetails?: () => void;
  onEditHosts?: () => void;
  onAddSchedule?: () => void;
};

export const EventDetailOverviewTab = memo(function EventDetailOverviewTab({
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
  canEditEvent = false,
  hasEventSchedule = false,
  onEditDetails,
  onEditHosts,
  onAddSchedule,
}: Props) {
  const { t } = useTranslation();
  const { visible, apps, openMapPicker, selectMapApp, closePicker } = useMapAppPicker(mapQuery);
  const isBeforeStartCountdownVisible = useMemo(
    () => isEventDetailBeforeStartCountdownVisible(eventDateIso, new Date()),
    [eventDateIso],
  );
  const onOpenMap = useCallback(() => {
    void openMapPicker();
  }, [openMapPicker]);
  const onSelectMapApp = useCallback(
    (appId: MapAppId) => {
      void selectMapApp(appId);
    },
    [selectMapApp],
  );

  return (
    <>
      <EventDetailOverviewCreatorsRow
        hostsLine={hostsLine}
        hostFaces={hostFaces}
        onEdit={canEditEvent ? onEditHosts : undefined}
      />

      {canEditEvent && !hasEventSchedule ? (
        <View style={styles.scheduleCard}>
          <CountdownTimer
            endsAt={countdownEndsAt}
            cellBackgroundColor={colors.background.secondary}
            cellBorderColor={colors.overlay.white22}
            textColor={colors.neutral.secondary}
            labelColor={colors.neutral.tertiary}
            style={styles.scheduleCountdown}
          />
          {onAddSchedule ? (
            <Button
              title={t('eventDetail.addSchedule')}
              onPress={onAddSchedule}
              accessibilityLabel={t('eventDetail.addSchedule')}
              style={styles.addSchedule}
              textStyle={styles.addScheduleText}
            />
          ) : null}
        </View>
      ) : isBeforeStartCountdownVisible ? (
        <CountdownTimer endsAt={countdownEndsAt} />
      ) : null}

      <View style={styles.infoHeader}>
        <Text style={styles.sectionHeading}>{t('eventDetail.infoHeading')}</Text>
        {canEditEvent && onEditDetails ? (
          <Button
            variant="link"
            title={t('eventDetail.edit')}
            onPress={onEditDetails}
            accessibilityLabel={t('eventDetail.edit')}
            rightIconSource={images.common.edit}
            rightIconStyle={styles.editIcon}
            textStyle={styles.editLinkText}
          />
        ) : null}
      </View>

      <EventDetailOverviewDateCard
        eventDateIso={eventDateIso}
        withTime={withTime}
        unconfirmedLabel={canEditEvent ? t('eventDetail.dateUnconfirmed') : undefined}
      />
      <EventDetailOverviewAddressCard
        city={addressCity}
        venue={addressVenue}
        mapQuery={mapQuery}
        onOpenMap={onOpenMap}
        unconfirmedLabel={canEditEvent ? t('eventDetail.placeUnconfirmed') : undefined}
      />

      <EventDetailMapAppPickerSheet
        visible={visible}
        apps={apps}
        onClose={closePicker}
        onSelectApp={onSelectMapApp}
      />

      <EventDetailOverviewGuestsSummaryCard
        guestsAttendingCount={guestsAttendingCount}
        guestsPendingCount={guestsPendingCount}
      />

      {/* <EventDetailOverviewGuestListSection goingGuests={goingGuests} /> */}
    </>
  );
});

const styles = StyleSheet.create({
  scheduleCard: {
    backgroundColor: colors.background.tertiary,
    borderRadius: 24,
    paddingHorizontal: 12,
    paddingTop: 16,
    paddingBottom: 24,
    marginBottom: 32,
  },
  scheduleCountdown: {
    marginTop: 0,
    marginBottom: 16,
  },
  addSchedule: {
    alignSelf: 'center',
    height: 32,
    paddingVertical: 0,
    paddingHorizontal: 18,
  },
  addScheduleText: {
    color: colors.background.primary,
    fontFamily: fontFamilies.medium,
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 16,
    letterSpacing: 0.4,
  },
  infoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  sectionHeading: {
    color: colors.neutral.primary,
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 24,
    fontFamily: fontFamilies.signikaSemiBold,
    marginBottom: 0,
  },
  editLinkText: {
    color: colors.accent[500],
    fontFamily: fontFamilies.semiBold,
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 24,
  },
  editIcon: {
    width: 16,
    height: 16,
    tintColor: colors.accent[500],
  },
  bodyText: {
    color: colors.neutral.primary,
    fontSize: 14,
    lineHeight: 20,
    fontFamily: fontFamilies.signikaLight,
    fontWeight: '300',
    marginBottom: 20,
  },
});
