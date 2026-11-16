import type { AlbumPerson } from '../../../data/eventAlbumPeople';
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
                onAlbumPhotoPress={onAlbumPhotoPress}
                onAlbumPhotoLike={onAlbumPhotoLike}
              />
            ))}
          </View>
        )}
      </View>
    );
  }

  return (
    <View>
      <Text style={styles.sectionTitle}>{t('eventDetail.albumPeopleTitle')}</Text>
      <Text style={styles.sectionSubtitle}>{t('eventDetail.albumPeopleSubtitle')}</Text>
      {screen.isLoading ? (
        <View style={styles.loading}>
          <Spinner />
        </View>
      ) : screen.visiblePeople.length === 0 && screen.hiddenPeople.length === 0 ? (
        <Text style={styles.empty}>{t('eventDetail.albumPeopleEmpty')}</Text>
      ) : (
        <>
          <View style={styles.grid}>
            {screen.visiblePeople.map((person) => (
              <EventDetailAlbumPersonCard
                key={person.id}
                person={person}
                width={cardW}
                displayName={displayName(person)}
                photosLabel={photosLabel(person.photosCount)}
                menuA11y={t('eventDetail.albumPeopleMenuA11y')}
                onPress={() => screen.onOpenPerson(person)}
                onMenuPress={isOrganizer ? () => screen.onOpenMenu(person) : undefined}
              />
            ))}
          </View>
          {screen.hiddenPeople.length > 0 ? (
            <View style={styles.hiddenBlock}>
              <View style={styles.hiddenTitleRow}>
                <Ionicons name="lock-closed" size={16} color={colors.neutral.primary} />
                <Text style={styles.hiddenTitle}>{t('eventDetail.albumPeopleHiddenTitle')}</Text>
              </View>
              <Text style={styles.sectionSubtitle}>{t('eventDetail.albumPeopleHiddenSubtitle')}</Text>
              <View style={styles.grid}>
                {screen.hiddenPeople.map((person) => (
                  <EventDetailAlbumPersonCard
                    key={person.id}
                    person={person}
                    width={cardW}
                    displayName={displayName(person)}
                    photosLabel={photosLabel(person.photosCount)}
                    menuA11y={t('eventDetail.albumPeopleMenuA11y')}
                    blurred
                    onPress={() => screen.onOpenPerson(person)}
                    onMenuPress={() => screen.onOpenMenu(person)}
                  />
                ))}
              </View>
            </View>
          ) : null}
        </>
      )}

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
        mergeLabel={t('eventDetail.albumPeopleMerge')}
        cancelLabel={t('eventDetail.albumPeopleCancel')}
        onClose={screen.onCloseMenu}
        onEditName={screen.onEditName}
        onToggleHidden={screen.onToggleHidden}
        onMerge={screen.onOpenMerge}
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
    </View>
  );
});

const styles = StyleSheet.create({
  sectionTitle: {
    color: colors.neutral.primary,
    fontFamily: fontFamilies.signikaBold,
    fontSize: 22,
    lineHeight: 28,
    marginBottom: 4,
  },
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
  hiddenBlock: {
    marginTop: 22,
  },
  hiddenTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  hiddenTitle: {
    color: colors.neutral.primary,
    fontFamily: fontFamilies.signikaSemiBold,
    fontSize: 18,
    lineHeight: 24,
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
