import type { EventMediaDraftItem } from '../../../data/eventMediaDraft';
import { EventMediaPreviewStrip } from './EventMediaPreviewStrip';
import { images } from '@/src/assets/images';
import { colors } from '@/src/ui';
import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';

const SEND_BUTTON = 58;
/** Gap between the bar and the bottom of the media (above the safe area). */
const BOTTOM_GAP = 30;
const SIDE_PADDING = 14;
/** Strip padding on both ends so it stays centred on screen and clears the upload button. */
const STRIP_SIDE_INSET = SEND_BUTTON + SIDE_PADDING + 10;

type Props = {
  items: EventMediaDraftItem[];
  selectedId: string;
  /** Cutting/uploading: strip and upload button are inactive. */
  disabled: boolean;
  bottomInset: number;
  photoA11y: (index: number) => string;
  videoA11y: (index: number) => string;
  removeA11y: string;
  uploadA11y: string;
  onSelect: (id: string) => void;
  onRemove: (id: string) => void;
  onUpload: () => void;
};

/** Bottom of the upload preview: thumbnail strip and the round upload button with a count. */
export function EventMediaPreviewBottomBar({
  items,
  selectedId,
  disabled,
  bottomInset,
  photoA11y,
  videoA11y,
  removeA11y,
  uploadA11y,
  onSelect,
  onRemove,
  onUpload,
}: Props) {
  return (
    <View style={[styles.root, { bottom: bottomInset + BOTTOM_GAP }]} pointerEvents="box-none">
      <View style={styles.row} pointerEvents="box-none">
        <EventMediaPreviewStrip
          items={items}
          selectedId={selectedId}
          disabled={disabled}
          sideInset={STRIP_SIDE_INSET}
          photoA11y={photoA11y}
          videoA11y={videoA11y}
          removeA11y={removeA11y}
          onSelect={onSelect}
          onRemove={onRemove}
        />
        <Pressable
          onPress={onUpload}
          disabled={disabled}
          accessibilityRole="button"
          accessibilityLabel={uploadA11y}
          style={({ pressed }) => [
            styles.sendButton,
            (pressed || disabled) && styles.sendButtonPressed,
          ]}
        >
          <Image
            source={images.common.upload}
            style={styles.uploadIcon}
            contentFit="contain"
            tintColor={colors.background.primary}
          />
          <View style={styles.countBadge} pointerEvents="none">
            <Text style={styles.countText}>{items.length}</Text>
          </View>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    position: 'absolute',
    left: 0,
    right: 0,
  },
  row: {
    justifyContent: 'center',
    // backgroundColor: 'red',
  },
  sendButton: {
    position: 'absolute',
    right: SIDE_PADDING,
    width: SEND_BUTTON,
    height: SEND_BUTTON,
    borderRadius: SEND_BUTTON / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.states.active,
  },
  sendButtonPressed: {
    opacity: 0.6,
  },
  uploadIcon: {
    width: 24,
    height: 24,
  },
  countBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    paddingHorizontal: 5,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.neutral.primary,
    borderWidth: 2,
    borderColor: '#000',
  },
  countText: {
    color: colors.background.primary,
    fontSize: 11,
    fontWeight: '800',
  },
});
