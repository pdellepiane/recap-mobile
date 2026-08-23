import { colors } from './colors';
import { fontFamilies } from './typography';
import { images } from '@/src/assets/images';
import analytics from '@/src/core/analytics';
import type { StyleProp, ViewStyle } from 'react-native';
import { Image, Pressable, StyleSheet, Text } from 'react-native';

export type FabTooltipProps = {
  label: string;
  onPress: () => void;
  accessibilityLabel: string;
  style?: StyleProp<ViewStyle>;
  trackingEvent?: string;
  trackingParams?: Record<string, any>;
};

/**
 * Pressable label pill with chevron — sits beside a FAB to explain its action.
 */
export function FabTooltip({
  label,
  onPress,
  accessibilityLabel,
  style,
  trackingEvent,
  trackingParams,
}: FabTooltipProps) {
  const handlePress = () => {
    if (trackingEvent) {
      void analytics.trackEvent(trackingEvent, trackingParams);
    }
    onPress();
  };

  return (
    <Pressable
      onPress={handlePress}
      style={({ pressed }) => [styles.wrap, pressed && styles.pressed, style]}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
    >
      <Text style={styles.label}>{label}</Text>
      <Image source={images.common.goToRight} style={styles.chevron} resizeMode="contain" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    maxWidth: 240,
    backgroundColor: colors.neutral.lightest,
    borderRadius: 4,
    paddingVertical: 10,
    paddingHorizontal: 12,
    shadowColor: colors.background.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  },
  pressed: {
    opacity: 0.9,
  },
  label: {
    flex: 1,
    color: colors.neutral.onLime,
    fontSize: 13,
    lineHeight: 18,
    fontFamily: fontFamilies.signikaMedium,
    fontWeight: '500',
  },
  chevron: {
    width: 14,
    height: 14,
    tintColor: colors.neutral.onLime,
  },
});
