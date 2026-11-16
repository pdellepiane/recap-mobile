import { ALBUM_PERSON_NAME_MAX, type AlbumPerson } from '../../../data/eventAlbumPeople';
import { AppImage, Button, SlideUpBottomModal, colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { Ionicons } from '@expo/vector-icons';
import { memo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

type MenuProps = {
  person: AlbumPerson | null;
  visible: boolean;
  displayName: string;
  photosLabel: string;
  editLabel: string;
  hideLabel: string;
  cancelLabel: string;
  onClose: () => void;
  onEditName: () => void;
  onToggleHidden: () => void;
};

export const EventDetailAlbumPersonMenuSheet = memo(function EventDetailAlbumPersonMenuSheet({
  person,
  visible,
  displayName,
  photosLabel,
  editLabel,
  hideLabel,
  cancelLabel,
  onClose,
  onEditName,
  onToggleHidden,
}: MenuProps) {
  return (
    <SlideUpBottomModal visible={visible} onRequestClose={onClose} sheetStyle={styles.sheet}>
      {person ? (
        <View style={styles.header}>
          {person.cropUrl ? (
            <AppImage source={{ uri: person.cropUrl }} style={styles.headerFace} contentFit="cover" />
          ) : (
            <View style={[styles.headerFace, styles.faceFallback]} />
          )}
          <View style={styles.headerCopy}>
            <Text style={styles.headerName} numberOfLines={1}>
              {displayName}
            </Text>
            <Text style={styles.headerCount}>{photosLabel}</Text>
          </View>
        </View>
      ) : null}
      <MenuRow icon="pencil-outline" label={editLabel} onPress={onEditName} />
      <MenuRow icon="eye-off-outline" label={hideLabel} onPress={onToggleHidden} />
      <MenuRow icon="trash-outline" label={cancelLabel} onPress={onClose} destructive />
    </SlideUpBottomModal>
  );
});

function MenuRow({
  icon,
  label,
  onPress,
  destructive = false,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
  destructive?: boolean;
}) {
  const color = destructive ? colors.states.error : colors.neutral.primary;
  return (
    <Pressable style={styles.row} onPress={onPress} accessibilityRole="button" accessibilityLabel={label}>
      <Ionicons name={icon} size={20} color={color} />
      <Text style={[styles.rowLabel, destructive && styles.rowLabelDestructive]}>{label}</Text>
    </Pressable>
  );
}

type RenameProps = {
  visible: boolean;
  title: string;
  value: string;
  saveLabel: string;
  closeLabel: string;
  saving: boolean;
  onChange: (value: string) => void;
  onClose: () => void;
  onSave: () => void;
};

export const EventDetailAlbumPersonRenameSheet = memo(function EventDetailAlbumPersonRenameSheet({
  visible,
  title,
  value,
  saveLabel,
  closeLabel,
  saving,
  onChange,
  onClose,
  onSave,
}: RenameProps) {
  return (
    <SlideUpBottomModal
      visible={visible}
      onRequestClose={onClose}
      avoidKeyboard
      sheetStyle={styles.renameSheet}
    >
      <View style={styles.renameHeader}>
        <Pressable onPress={onClose} hitSlop={8} accessibilityRole="button" accessibilityLabel={closeLabel}>
          <Ionicons name="close" size={22} color={colors.neutral.primary} />
        </Pressable>
        <Text style={styles.renameTitle}>{title}</Text>
        <View style={styles.renameSpacer} />
      </View>
      <View style={styles.field}>
        <TextInput
          value={value}
          onChangeText={(next) => onChange(next.slice(0, ALBUM_PERSON_NAME_MAX))}
          style={styles.input}
          maxLength={ALBUM_PERSON_NAME_MAX}
          autoFocus
          selectionColor={colors.accent[500]}
          cursorColor={colors.neutral.primary}
        />
        {value.length > 0 ? (
          <Pressable onPress={() => onChange('')} hitSlop={8} accessibilityRole="button">
            <Ionicons name="close-circle" size={18} color={colors.neutral.secondary} />
          </Pressable>
        ) : null}
      </View>
      <Text style={styles.counter}>
        {value.length}/{ALBUM_PERSON_NAME_MAX}
      </Text>
      <Button
        title={saveLabel}
        onPress={onSave}
        loading={saving}
        variant="secondary"
        accessibilityLabel={saveLabel}
      />
    </SlideUpBottomModal>
  );
});

type MergeProps = {
  visible: boolean;
  title: string;
  people: AlbumPerson[];
  unnamedLabel: string;
  onClose: () => void;
  onSelect: (personId: string) => void;
};

export const EventDetailAlbumPersonMergeSheet = memo(function EventDetailAlbumPersonMergeSheet({
  visible,
  title,
  people,
  unnamedLabel,
  onClose,
  onSelect,
}: MergeProps) {
  return (
    <SlideUpBottomModal visible={visible} onRequestClose={onClose} sheetStyle={styles.sheet}>
      <Text style={styles.mergeTitle}>{title}</Text>
      <ScrollView style={styles.mergeList} keyboardShouldPersistTaps="handled">
        {people.map((person) => {
          const name = person.name || unnamedLabel;
          return (
            <Pressable
              key={person.id}
              style={styles.mergeRow}
              onPress={() => onSelect(person.id)}
              accessibilityRole="button"
              accessibilityLabel={name}
            >
              {person.cropUrl ? (
                <AppImage
                  source={{ uri: person.cropUrl }}
                  style={styles.mergeFace}
                  contentFit="cover"
                  blurRadius={person.isHidden ? 18 : 0}
                />
              ) : (
                <View style={[styles.mergeFace, styles.faceFallback]} />
              )}
              <Text style={styles.mergeName} numberOfLines={1}>
                {name}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </SlideUpBottomModal>
  );
});

const styles = StyleSheet.create({
  renameSheet: {
    backgroundColor: colors.background.secondary,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 20,
  },
  sheet: {
    backgroundColor: colors.background.secondary,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  headerFace: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  faceFallback: {
    backgroundColor: colors.background.elevated,
  },
  headerCopy: {
    flex: 1,
  },
  headerName: {
    color: colors.neutral.primary,
    fontFamily: fontFamilies.signikaSemiBold,
    fontSize: 18,
    lineHeight: 22,
  },
  headerCount: {
    color: colors.neutral.secondary,
    fontFamily: fontFamilies.signikaRegular,
    fontSize: 14,
    lineHeight: 18,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 14,
  },
  rowLabel: {
    color: colors.neutral.primary,
    fontFamily: fontFamilies.signikaRegular,
    fontSize: 16,
    lineHeight: 22,
  },
  rowLabelDestructive: {
    color: colors.states.error,
  },
  renameHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
  },
  renameTitle: {
    flex: 1,
    textAlign: 'center',
    color: colors.neutral.primary,
    fontFamily: fontFamilies.signikaSemiBold,
    fontSize: 17,
    lineHeight: 22,
  },
  renameSpacer: {
    width: 22,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.primary,
    borderRadius: 12,
    paddingHorizontal: 14,
    minHeight: 48,
  },
  input: {
    flex: 1,
    color: colors.neutral.primary,
    fontFamily: fontFamilies.signikaRegular,
    fontSize: 16,
    paddingVertical: 12,
  },
  counter: {
    alignSelf: 'flex-end',
    marginTop: 6,
    marginBottom: 16,
    color: colors.neutral.secondary,
    fontFamily: fontFamilies.signikaRegular,
    fontSize: 12,
    lineHeight: 16,
  },
  mergeTitle: {
    color: colors.neutral.primary,
    fontFamily: fontFamilies.signikaSemiBold,
    fontSize: 18,
    lineHeight: 24,
    marginBottom: 8,
  },
  mergeList: {
    maxHeight: 320,
  },
  mergeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
  },
  mergeFace: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  mergeName: {
    flex: 1,
    color: colors.neutral.primary,
    fontFamily: fontFamilies.signikaRegular,
    fontSize: 16,
  },
});
