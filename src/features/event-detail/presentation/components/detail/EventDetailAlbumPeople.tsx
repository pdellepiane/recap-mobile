import type { AlbumPerson } from '../../../data/eventAlbumPeople';
import { setCachedEventAlbumPhoto } from '../../../data/eventAlbumPhotoCache';
import { useEventDetailAlbumPeople } from '../../hooks/useEventDetailAlbumPeople';
import { EventDetailAlbumPersonCard } from './EventDetailAlbumPersonCard';
import {
  EventDetailAlbumPersonMenuSheet,
  EventDetailAlbumPersonMergeSheet,
  EventDetailAlbumPersonRenameSheet,
} from './EventDetailAlbumPersonSheets';
import { EventDetailAlbumTile } from './EventDetailAlbumTile';
import { useTranslation } from '@/src/i18n';
import { colors, Spinner } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { Ionicons } from '@expo/vector-icons';
import { memo, useCallback } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

const GAP = 12;

type Props = {
  eventId: string;
  contentW: number;
  isOrganizer?: boolean;
  onAlbumPhotoPress?: (photoId: string) => void;
  onAlbumPhotoLike?: (photoId: string) => void;
};

export const EventDetailAlbumPeople = memo(function EventDetailAlbumPeople({
  eventId,
  contentW,
  isOrganizer = false,
  onAlbumPhotoPress,
  onAlbumPhotoLike,
}: Props) {
  const { t } = useTranslation();
  const screen = useEventDetailAlbumPeople(eventId, isOrganizer);
  const cardW = Math.max(0, (contentW - GAP) / 2);
  const photoW = cardW;

  const displayName = useCallback(
    (person: AlbumPerson) => person.name || t('eventDetail.albumPeopleUnnamed'),
    [t],
  );
  const photosLabel = useCallback(
    (count: number) => t('eventDetail.albumPeoplePhotoCount', { count }),
    [t],
  );
  const onPersonPhotoPress = useCallback(
    (photoId: string) => {
      const photo = screen.openedPhotos.find((item) => item.id === photoId);
      if (photo) {
        setCachedEventAlbumPhoto(eventId, photo);
      }
      onAlbumPhotoPress?.(photoId);
    },
    [eventId, onAlbumPhotoPress, screen.openedPhotos],
  );
  const gridPeople = isOrganizer ? screen.people : screen.visiblePeople;

  const sheets = (
    <>
      <EventDetailAlbumPersonMenuSheet
        person={screen.menuPerson}
        visible={screen.menuVisible}
        displayName={screen.menuPerson ? displayName(screen.menuPerson) : ''}
        photosLabel={screen.menuPerson ? photosLabel(screen.menuPerson.photosCount) : ''}
        editLabel={t('eventDetail.albumPeopleEditName')}
        hideLabel={t(
          screen.menuPerson?.isHidden
            ? 'eventDetail.albumPeopleShow'
            : 'eventDetail.albumPeopleHide',
        )}
        cancelLabel={t('eventDetail.albumPeopleCancel')}
        onClose={screen.onCloseMenu}
        onEditName={screen.onEditName}
        onToggleHidden={screen.onToggleHidden}
      />
      <EventDetailAlbumPersonRenameSheet
        visible={screen.renameOpen}
        title={t('eventDetail.albumPeopleEditName')}
        value={screen.renameDraft}
        saveLabel={t('eventDetail.albumPeopleSave')}
        closeLabel={t('common.close')}
        saving={screen.saving}
        onChange={screen.setRenameDraft}
        onClose={screen.onCloseRename}
        onSave={screen.onSaveName}
      />
      <EventDetailAlbumPersonMergeSheet
        visible={screen.mergeOpen}
        title={t('eventDetail.albumPeopleMergeTitle')}
        people={screen.mergeTargets}
        unnamedLabel={t('eventDetail.albumPeopleUnnamed')}
        onClose={screen.onCloseMerge}
        onSelect={screen.onMergeInto}
      />
    </>
  );

  if (screen.openedPerson) {
    const person = screen.openedPerson;
    return (
      <View>
        <Pressable
          style={styles.backRow}
          onPress={screen.onClosePerson}
          accessibilityRole="button"
          accessibilityLabel={t('common.back')}
        >
          <Ionicons name="chevron-back" size={20} color={colors.neutral.primary} />
          <Text style={styles.backName} numberOfLines={1}>
            {displayName(person)}
          </Text>
        </Pressable>
        <Text style={styles.sectionSubtitle}>{photosLabel(person.photosCount)}</Text>
        {screen.openedPhotosLoading ? (
          <View style={styles.loading}>
            <Spinner />
          </View>
        ) : screen.openedPhotos.length === 0 ? (
          <Text style={styles.empty}>{t('eventDetail.albumPeoplePhotosEmpty')}</Text>
        ) : (
          <View style={styles.grid}>
            {screen.openedPhotos.map((photo) => (
              <EventDetailAlbumTile
                key={photo.id}
                photo={photo}
                width={photoW}
                onAlbumPhotoPress={onPersonPhotoPress}
                onAlbumPhotoLike={onAlbumPhotoLike}
                assignLabel={isOrganizer ? t('eventDetail.albumPeopleMerge') : undefined}
                onAssignPerson={isOrganizer ? () => screen.onOpenMerge(photo.id) : undefined}
              />
            ))}
          </View>
        )}
        {sheets}
      </View>
    );
  }

  return (
    <View>
      {screen.isLoading ? (
        <View style={styles.loading}>
          <Spinner />
        </View>
      ) : gridPeople.length === 0 ? (
        <Text style={styles.empty}>{t('eventDetail.albumPeopleEmpty')}</Text>
      ) : (
        <View style={styles.grid}>
          {gridPeople.map((person) => (
            <EventDetailAlbumPersonCard
              key={person.id}
              person={person}
              width={cardW}
              displayName={displayName(person)}
              photosLabel={photosLabel(person.photosCount)}
              menuA11y={t('eventDetail.albumPeopleMenuA11y')}
              hidden={isOrganizer && person.isHidden}
              onPress={() => screen.onOpenPerson(person)}
              onMenuPress={isOrganizer ? () => screen.onOpenMenu(person) : undefined}
            />
          ))}
        </View>
      )}
      {sheets}
    </View>
  );
});

const styles = StyleSheet.create({
  sectionSubtitle: {
    color: colors.neutral.secondary,
    fontFamily: fontFamilies.signikaRegular,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: GAP,
  },
  loading: {
    paddingVertical: 28,
    alignItems: 'center',
  },
  empty: {
    color: colors.neutral.secondary,
    fontSize: 15,
    lineHeight: 22,
  },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 4,
  },
  backName: {
    flex: 1,
    color: colors.neutral.primary,
    fontFamily: fontFamilies.signikaBold,
    fontSize: 22,
    lineHeight: 28,
  },
});
