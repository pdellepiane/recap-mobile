import { images } from '@/src/assets/images';
import { useTranslation } from '@/src/i18n';
import { colors, radii } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { Image, StyleSheet, Text, View } from 'react-native';
import { RectButton } from 'react-native-gesture-handler';

type Props = {
  side: 'left' | 'right';
  onPress: () => void;
  icon: any;
  label: string;
  a11yLabel: string;
  style: any;
};

/** Swipe action button - 50% width, auto-triggers on swipe release or requires click. */
export function EventChallengeListCardSwipeActions({
  side,
  onPress,
  icon,
  label,
  a11yLabel,
  style,
}: Props) {
  return (
    <RectButton
      onPress={onPress}
      style={[styles.action, style]}
      accessibilityRole="button"
      accessibilityLabel={a11yLabel}
    >
      <Image
        source={icon}
        style={styles.icon}
        resizeMode="contain"
        tintColor={colors.neutral.primary}
        accessibilityElementsHidden
      />
      <Text style={styles.label}>{label}</Text>
    </RectButton>
  );
}

const styles = StyleSheet.create({
  action: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  icon: {
    width: 22,
    height: 22,
  },
  label: {
    color: colors.neutral.primary,
    fontSize: 12,
    lineHeight: 16,
    fontFamily: fontFamilies.signikaSemiBold,
    fontWeight: '600',
  },
});
