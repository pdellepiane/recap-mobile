import { formatAlbumVideoDuration } from '../../../data/eventAlbum';
import { draftVideoSelectedMs, type EventMediaDraftItem } from '../../../data/eventMediaDraft';
import { images } from '@/src/assets/images';
import { AppImage, colors } from '@/src/ui';
import { Image } from 'expo-image';
import { memo, useEffect, useRef } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

const THUMB = 64;
const GAP = 6;

type Props = {
  items: EventMediaDraftItem[];
  selectedId: string | undefined;
  disabled?: boolean;
  /** Horizontal space at both ends of the row (keeps thumbs clear of side buttons). */
  sideInset?: number;
  photoA11y: (index: number) => string;
  videoA11y: (index: number) => string;
  removeA11y: string;
  onSelect: (id: string) => void;
  onRemove: (id: string) => void;
};

const StripThumb = memo(function StripThumb({
  item,
  selected,
  disabled,
  label,
  removeA11y,
  onSelect,
  onRemove,
}: {
  item: EventMediaDraftItem;
  selected: boolean;
  disabled: boolean;
  label: string;
  removeA11y: string;
  onSelect: (id: string) => void;
  onRemove: (id: string) => void;
}) {
  const isVideo = item.kind === 'video';
  const selectedMs = isVideo ? draftVideoSelectedMs(item) : null;
  const duration = selectedMs != null ? formatAlbumVideoDuration(selectedMs / 1000) : '';
  return (
    <Pressable
      // WhatsApp-style: first tap selects, tapping the selected item (trash) removes it.
      onPress={() => (selected ? onRemove(item.id) : onSelect(item.id))}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={selected ? removeA11y : label}
      style={[styles.thumb, selected && styles.thumbSelected]}
    >
      {isVideo ? (
        item.thumbnail ? (
          <Image source={item.thumbnail} style={styles.thumbImage} contentFit="cover" />
        ) : (
          <View style={[styles.thumbImage, styles.thumbLoading]}>
            <ActivityIndicator size="small" color={colors.neutral.primary} />
          </View>
        )
      ) : (
        <AppImage source={{ uri: item.uri }} style={styles.thumbImage} contentFit="cover" />
      )}
      {isVideo && duration && !selected ? (
        <Text style={styles.duration} pointerEvents="none">
          {duration}
        </Text>
      ) : null}
      {selected ? (
        <View style={styles.trashOverlay} pointerEvents="none">
          <Image
            source={images.common.remove}
            style={styles.trashIcon}
            contentFit="contain"
            tintColor={colors.neutral.primary}
          />
        </View>
      ) : null}
    </Pressable>
  );
});

/** Picked media along the bottom; selected item shows a trash overlay. */
export function EventMediaPreviewStrip({
  items,
  selectedId,
  disabled = false,
  sideInset = 4,
  photoA11y,
  videoA11y,
  removeA11y,
  onSelect,
  onRemove,
}: Props) {
  const scrollRef = useRef<ScrollView>(null);
  const selectedIndex = items.findIndex((item) => item.id === selectedId);

  useEffect(() => {
    if (selectedIndex < 0) {
      return;
    }
    scrollRef.current?.scrollTo({
      x: Math.max(0, sideInset + selectedIndex * (THUMB + GAP) - THUMB * 2),
      animated: true,
    });
  }, [selectedIndex, sideInset]);

  return (
    <ScrollView
      ref={scrollRef}
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={[styles.content, { paddingHorizontal: sideInset }]}
    >
      {items.map((item, index) => (
        <StripThumb
          key={item.id}
          item={item}
          selected={item.id === selectedId}
          disabled={disabled}
          label={item.kind === 'video' ? videoA11y(index) : photoA11y(index)}
          removeA11y={removeA11y}
          onSelect={onSelect}
          onRemove={onRemove}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    // Few items: centred; many: scrolls from the start.
    flexGrow: 1,
    justifyContent: 'center',
    gap: GAP,
  },
  thumb: {
    width: THUMB,
    height: THUMB,
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'transparent',
    backgroundColor: colors.background.elevated,
  },
  thumbSelected: {
    borderColor: colors.neutral.primary,
  },
  thumbImage: {
    width: '100%',
    height: '100%',
  },
  thumbLoading: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background.elevated,
  },
  duration: {
    position: 'absolute',
    right: 4,
    bottom: 3,
    color: colors.neutral.primary,
    fontSize: 11,
    fontWeight: '700',
    textShadowColor: 'rgba(0, 0, 0, 0.6)',
    textShadowRadius: 3,
  },
  trashOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.overlay.black45,
  },
  trashIcon: {
    width: 26,
    height: 26,
  },
});
