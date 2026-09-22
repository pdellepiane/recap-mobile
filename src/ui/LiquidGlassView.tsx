import { colors } from './colors';
import { BlurView } from 'expo-blur';
import { GlassView, isGlassEffectAPIAvailable, isLiquidGlassAvailable } from 'expo-glass-effect';
import { useEffect, useState, type ReactNode } from 'react';
import {
  AccessibilityInfo,
  Platform,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

type Props = {
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Native liquid-glass touch highlight (iOS 26+). Frozen at mount. */
  isInteractive?: boolean;
};

function useReduceTransparency(): boolean {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    let mounted = true;
    const apply = (value: boolean) => {
      if (mounted) {
        setEnabled(value);
      }
    };

    void AccessibilityInfo.isReduceTransparencyEnabled().then(apply);
    const subscription = AccessibilityInfo.addEventListener('reduceTransparencyChanged', apply);
    return () => {
      mounted = false;
      subscription.remove();
    };
  }, []);

  return enabled;
}

function canUseNativeLiquidGlass(): boolean {
  if (Platform.OS !== 'ios') {
    return false;
  }
  try {
    return isLiquidGlassAvailable() && isGlassEffectAPIAvailable();
  } catch {
    return false;
  }
}

/**
 * iOS 26 `UIGlassEffect` when available. No opaque fill — the material samples
 * whatever is composited behind this view. BlurView on older iOS; tinted fallback elsewhere.
 */
export function LiquidGlassView({ children, style, isInteractive = true }: Props) {
  const reduceTransparency = useReduceTransparency();
  const useNativeGlass = !reduceTransparency && canUseNativeLiquidGlass();

  if (useNativeGlass) {
    return (
      <GlassView
        glassEffectStyle="regular"
        colorScheme="dark"
        isInteractive={isInteractive}
        style={style}
      >
        {children}
      </GlassView>
    );
  }

  if (Platform.OS === 'ios' && !reduceTransparency) {
    return (
      <BlurView intensity={48} tint="systemChromeMaterialDark" style={[styles.clip, style]}>
        {children}
      </BlurView>
    );
  }

  return <View style={[styles.fallback, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  clip: {
    overflow: 'hidden',
  },
  fallback: {
    overflow: 'hidden',
    backgroundColor: colors.overlay.glassFill,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.overlay.glassStroke,
  },
});
