import { images } from '@/src/assets/images';
import { colors } from '@/src/ui';
import type { FlashMode } from 'expo-camera';
import { Pressable, Image as RNImage, StyleSheet, View } from 'react-native';

const CONTROL_SIZE = 56;

type Props = {
  flash: FlashMode;
  flashAvailable: boolean;
  flashOnLabel: string;
  flashOffLabel: string;
  switchCameraLabel: string;
  onToggleFlash: () => void;
  onToggleFacing: () => void;
};

export function HomeQrScannerControlsRow({
  flash,
  flashAvailable,
  flashOnLabel,
  flashOffLabel,
  switchCameraLabel,
  onToggleFlash,
  onToggleFacing,
}: Props) {
  return (
    <View style={styles.cameraBottomRow} pointerEvents="box-none">
      <Pressable
        onPress={onToggleFlash}
        disabled={!flashAvailable}
        hitSlop={10}
        style={({ pressed }) => [
          styles.controlBtn,
          flash === 'on' && styles.controlBtnActive,
          !flashAvailable && styles.controlBtnDisabled,
          pressed && styles.pressed,
        ]}
        accessibilityRole="button"
        accessibilityLabel={flash === 'on' ? flashOnLabel : flashOffLabel}
      >
        <RNImage
          source={images.common.camera.flash}
          style={[
            styles.controlIcon,
            flash === 'off' && styles.controlIconMuted,
            !flashAvailable && styles.controlIconUnavailable,
          ]}
          resizeMode="contain"
        />
      </Pressable>
      <View style={styles.spacer} />
      <Pressable
        onPress={onToggleFacing}
        hitSlop={10}
        style={({ pressed }) => [styles.controlBtn, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel={switchCameraLabel}
      >
        <RNImage
          source={images.common.camera.switch}
          style={styles.controlIcon}
          resizeMode="contain"
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  cameraBottomRow: {
    position: 'absolute',
    left: 20,
    right: 20,
    bottom: 18,
    zIndex: 3,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  controlBtn: {
    width: CONTROL_SIZE,
    height: CONTROL_SIZE,
    borderRadius: CONTROL_SIZE / 2,
    backgroundColor: colors.background.primaryOpacity5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  controlIcon: {
    width: 28,
    height: 28,
  },
  controlIconMuted: {
    opacity: 0.52,
  },
  controlIconUnavailable: {
    opacity: 0.35,
  },
  controlBtnActive: {
    backgroundColor: colors.background.primaryOpacity5,
  },
  controlBtnDisabled: {
    opacity: 0.7,
  },
  spacer: {
    flex: 1,
  },
  pressed: {
    opacity: 0.82,
  },
});
