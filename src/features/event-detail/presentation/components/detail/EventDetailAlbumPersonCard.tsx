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
  blurred?: boolean;
  onPress: () => void;
  onMenuPress?: () => void;
};

export const EventDetailAlbumPersonCard = memo(function EventDetailAlbumPersonCard({
  person,
  width,
  displayName,
  photosLabel,
  menuA11y,
  blurred = false,
  onPress,
  onMenuPress,
}: Props) {
  return (
    <Pressable
      style={[styles.card, { width }]}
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
            style={styles.face}
            contentFit="cover"
            blurRadius={blurred ? 18 : 0}
          />
        ) : (
          <View style={[styles.face, styles.faceFallback]} />
        )}
      </View>
      <Text style={styles.name} numberOfLines={1}>
        {displayName}
      </Text>
      <Text style={styles.count} numberOfLines={1}>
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
  count: {
    marginTop: 2,
    color: colors.neutral.secondary,
    fontFamily: fontFamilies.signikaRegular,
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
  },
});
