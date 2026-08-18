import {
  hasSeenAlbumFaceSearchFabTooltip,
  markAlbumFaceSearchFabTooltipSeen,
} from '../../../data/albumFaceSearchFabTooltipStorage';
import { images } from '@/src/assets/images';
import { useTranslation } from '@/src/i18n';
import { colors, FabTooltip } from '@/src/ui';
import { useCallback, useEffect, useState } from 'react';
import { Image as RNImage, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Props = {
  onPress: () => void;
  /** When false, the parent screen already applied bottom safe area. */
  respectBottomSafeArea?: boolean;
  bottomOffset?: number;
};

/**
 * Album tab FAB: face search with a one-time tooltip (purple, bottom-right overlay).
 */
export function FloatingAlbumFaceSearchFab({
  onPress,
  respectBottomSafeArea = true,
  bottomOffset = 0,
}: Props) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const bottom = (respectBottomSafeArea ? insets.bottom + 24 : 24) + bottomOffset;
  const accessibilityLabel = t('eventDetail.albumFaceSearchFabA11y');
  const [showTooltip, setShowTooltip] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const seen = await hasSeenAlbumFaceSearchFabTooltip();
      if (cancelled || seen) {
        return;
      }
      setShowTooltip(true);
      await markAlbumFaceSearchFabTooltipSeen();
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const dismissTooltip = useCallback(() => {
    setShowTooltip(false);
    void markAlbumFaceSearchFabTooltipSeen();
  }, []);

  const handlePress = useCallback(() => {
    dismissTooltip();
    onPress();
  }, [dismissTooltip, onPress]);

  return (
    <View style={styles.overlay} pointerEvents="box-none">
      <View style={[styles.row, { bottom }]} pointerEvents="box-none">
        {showTooltip ? (
          <FabTooltip
            label={t('eventDetail.albumFaceSearchFabHint')}
            onPress={handlePress}
            accessibilityLabel={accessibilityLabel}
          />
        ) : null}
        <TouchableOpacity
          activeOpacity={0.88}
          onPress={handlePress}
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
    /** Above {@link FloatingCameraFab} (zIndex 300). */
    zIndex: 301,
    elevation: 26,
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
