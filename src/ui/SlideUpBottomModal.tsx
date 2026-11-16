import { colors } from './colors';
import type { ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Keyboard,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
  type KeyboardEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import {
  initialWindowMetrics,
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

export type SlideUpBottomModalProps = {
  visible: boolean;
  onRequestClose: () => void;
  children: ReactNode;
  /** Padding around the sheet (horizontal gutters, bottom inset). */
  contentContainerStyle?: StyleProp<ViewStyle>;
  /** Card that slides up (e.g. radius, background, padding). */
  sheetStyle?: StyleProp<ViewStyle>;
  /** Backdrop color (opacity is animated 0 → 1). */
  dimColor?: string;
  /** Lifts the sheet above the keyboard. */
  avoidKeyboard?: boolean;
};

/**
 * Full-screen dim + sheet that springs up from below. Uses `animationType="none"` on `Modal`
 * so timing matches on iOS and Android (transparent `slide` is unreliable).
 */
export function SlideUpBottomModal({
  visible,
  onRequestClose,
  children,
  contentContainerStyle,
  sheetStyle,
  dimColor = colors.overlay.black70,
  avoidKeyboard = false,
}: SlideUpBottomModalProps) {
  const { height: windowHeight } = useWindowDimensions();
  const slideDistance = Math.min(480, windowHeight * 0.55);
  const translateY = useRef(new Animated.Value(slideDistance)).current;
  const dimOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const slide = slideDistance;
    if (!visible) {
      translateY.stopAnimation();
      dimOpacity.stopAnimation();
      translateY.setValue(slide);
      dimOpacity.setValue(0);
      return;
    }
    translateY.setValue(slide);
    dimOpacity.setValue(0);
    const animation = Animated.parallel([
      Animated.timing(dimOpacity, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.spring(translateY, {
        toValue: 0,
        useNativeDriver: true,
        friction: 9,
        tension: 68,
      }),
    ]);
    animation.start();
    return () => {
      animation.stop();
      translateY.stopAnimation();
      dimOpacity.stopAnimation();
    };
  }, [slideDistance, visible, translateY, dimOpacity]);

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onRequestClose}>
      {/* Modal hosts a new window; provide safe-area so Android nav inset is available. */}
      <SafeAreaProvider initialMetrics={initialWindowMetrics}>
        <SlideUpBottomModalBody
          onRequestClose={onRequestClose}
          contentContainerStyle={contentContainerStyle}
          sheetStyle={sheetStyle}
          dimColor={dimColor}
          dimOpacity={dimOpacity}
          translateY={translateY}
          avoidKeyboard={avoidKeyboard}
        >
          {children}
        </SlideUpBottomModalBody>
      </SafeAreaProvider>
    </Modal>
  );
}

function SlideUpBottomModalBody({
  onRequestClose,
  children,
  contentContainerStyle,
  sheetStyle,
  dimColor,
  dimOpacity,
  translateY,
  avoidKeyboard,
}: {
  onRequestClose: () => void;
  children: ReactNode;
  contentContainerStyle?: StyleProp<ViewStyle>;
  sheetStyle?: StyleProp<ViewStyle>;
  dimColor: string;
  dimOpacity: Animated.Value;
  translateY: Animated.Value;
  avoidKeyboard: boolean;
}) {
  const insets = useSafeAreaInsets();
  const keyboardHeight = useKeyboardHeight(avoidKeyboard);
  const restingInset = Platform.OS === 'android' ? insets.bottom + 18 : insets.bottom;
  const paddingBottom = keyboardHeight > 0 ? keyboardHeight + 12 : restingInset;

  return (
    <View
      style={[
        styles.overlayContainer,
        { paddingBottom },
        contentContainerStyle,
      ]}
    >
      <Animated.View style={[styles.dim, { backgroundColor: dimColor, opacity: dimOpacity }]} />
      <Pressable style={StyleSheet.absoluteFill} onPress={onRequestClose} />
      <Animated.View style={[styles.sheet, sheetStyle, { transform: [{ translateY }] }]}>
        {children}
      </Animated.View>
    </View>
  );
}

function useKeyboardHeight(enabled: boolean): number {
  const [height, setHeight] = useState(0);

  useEffect(() => {
    if (!enabled) {
      setHeight(0);
      return;
    }
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const onShow = (event: KeyboardEvent) => {
      setHeight(event.endCoordinates.height);
    };
    const onHide = () => {
      setHeight(0);
    };
    const showSub = Keyboard.addListener(showEvent, onShow);
    const hideSub = Keyboard.addListener(hideEvent, onHide);
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [enabled]);

  return enabled ? height : 0;
}

const styles = StyleSheet.create({
  overlayContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingHorizontal: 18,
  },
  dim: {
    ...StyleSheet.absoluteFillObject,
  },
  sheet: {
    borderRadius: 32,
    backgroundColor: colors.background.elevated,
    paddingHorizontal: 22,
    paddingTop: 28,
    paddingBottom: 26,
    overflow: 'hidden',
  },
});
