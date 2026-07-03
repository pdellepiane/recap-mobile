import { images } from '@/src/assets/images';
import { useTranslation } from '@/src/i18n';
import { colors, FabTooltip } from '@/src/ui';
import { Image as RNImage, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Props = {
  onPress: () => void;
  /** When false, the parent screen already applied bottom safe area. */
  respectBottomSafeArea?: boolean;
  bottomOffset?: number;
};

/**
 * Album tab FAB: face search with tooltip (purple, bottom-right overlay).
 */
export function FloatingAlbumFaceSearchFab({
  onPress,
  respectBottomSafeArea = true,
  bottomOffset = 0,
}: Props) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const bottom = (respectBottomSafeArea ? Math.max(insets.bottom, 16) + 8 : 24) + bottomOffset;
  const accessibilityLabel = t('eventDetail.albumFaceSearchFabA11y');

  return (
    <View style={styles.overlay} pointerEvents="box-none">
      <View style={[styles.row, { bottom }]} pointerEvents="box-none">
        <FabTooltip
          label={t('eventDetail.albumFaceSearchFabHint')}
          onPress={onPress}
          accessibilityLabel={accessibilityLabel}
        />
        <TouchableOpacity
          activeOpacity={0.88}
          onPress={onPress}
          style={styles.fab}
          accessibilityRole="button"
          accessibilityLabel={accessibilityLabel}
          hitSlop={{ top: 12, right: 12, bottom: 12, left: 12 }}
        >
          <RNImage
            source={images.eventDetail.album.searchFace}
            style={styles.fabIcon}
            resizeMode="contain"
          />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 299,
    elevation: 23,
  },
  row: {
    position: 'absolute',
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  fab: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.brand[600],
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.background.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 25,
  },
  fabIcon: {
    width: 34,
    height: 34,
  },
});
