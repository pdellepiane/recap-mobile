import type { AlbumPerson } from '../../../data/eventAlbumPeople';
import { AppImage, colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { Ionicons } from '@expo/vector-icons';
import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type Props = {
  person: AlbumPerson;
  width: number;
  displayName: string;
  photosLabel: string;
  menuA11y?: string;
  /** Host hid this person from guests. */
  hidden?: boolean;
  onPress: () => void;
  onMenuPress?: () => void;
};

export const EventDetailAlbumPersonCard = memo(function EventDetailAlbumPersonCard({
  person,
  width,
  displayName,
  photosLabel,
  menuA11y,
  hidden = false,
  onPress,
  onMenuPress,
}: Props) {
  return (
    <Pressable
      style={[styles.card, { width }, hidden && styles.cardHidden]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={displayName}
    >
      {onMenuPress ? (
        <Pressable
          style={styles.menu}
          onPress={onMenuPress}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={menuA11y}
        >
          <Ionicons name="ellipsis-horizontal" size={18} color={colors.neutral.primary} />
        </Pressable>
      ) : null}
      <View style={styles.faceWrap}>
        {person.cropUrl ? (
          <AppImage
            source={{ uri: person.cropUrl }}
            style={[styles.face, hidden && styles.faceHidden]}
            contentFit="cover"
          />
        ) : (
          <View style={[styles.face, styles.faceFallback]} />
        )}
        {hidden ? <View style={styles.faceDim} /> : null}
        {hidden ? (
          <View style={styles.hiddenIcon} pointerEvents="none">
            <View style={styles.hiddenIconBadge}>
              <Ionicons name="eye-off" size={20} color={colors.neutral.primary} />
            </View>
          </View>
        ) : null}
      </View>
      <Text style={[styles.name, hidden && styles.nameHidden]} numberOfLines={1}>
        {displayName}
      </Text>
      <Text style={[styles.count, hidden && styles.countHidden]} numberOfLines={1}>
        {photosLabel}
      </Text>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.background.secondary,
    borderRadius: 16,
    paddingTop: 16,
    paddingBottom: 14,
    paddingHorizontal: 10,
    alignItems: 'center',
  },
  cardHidden: {
    backgroundColor: colors.background.elevated,
  },
  menu: {
    position: 'absolute',
    top: 8,
    right: 8,
    zIndex: 1,
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  faceWrap: {
    position: 'relative',
    width: 88,
    height: 88,
    borderRadius: 44,
    overflow: 'hidden',
    marginBottom: 10,
    backgroundColor: colors.background.elevated,
  },
  face: {
    width: 88,
    height: 88,
  },
  faceHidden: {
    opacity: 0.45,
  },
  faceDim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(80, 80, 80, 0.45)',
  },
  hiddenIcon: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hiddenIconBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(20, 20, 20, 0.72)',
  },
  faceFallback: {
    backgroundColor: colors.background.elevated,
  },
  name: {
    color: colors.neutral.primary,
    fontFamily: fontFamilies.signikaSemiBold,
    fontSize: 16,
    lineHeight: 20,
    textAlign: 'center',
  },
  nameHidden: {
    color: colors.neutral.tertiary,
  },
  count: {
    marginTop: 2,
    color: colors.neutral.secondary,
    fontFamily: fontFamilies.signikaRegular,
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
  },
  countHidden: {
    color: colors.neutral.disabled,
  },
});
