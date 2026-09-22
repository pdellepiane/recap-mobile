import { colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import {
  Image,
  ImageSourcePropType,
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';

export type HomeBannerCtaPillProps = {
  label: string;
  /** Right chevron; omit for text-only pills (e.g. “Ver Recap”). */
  trailingIcon?: ImageSourcePropType;
  style?: StyleProp<ViewStyle>;
  labelStyle?: StyleProp<TextStyle>;
};

export function HomeBannerCtaPill({
  label,
  trailingIcon,
  style,
  labelStyle,
}: HomeBannerCtaPillProps) {
  return (
    <View style={[styles.base, style]}>
      <Text style={[styles.label, labelStyle]}>{label}</Text>
      {trailingIcon ? (
        <Image source={trailingIcon} style={styles.icon} resizeMode="contain" />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    justifyContent: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    height: 32,
    width: 108,
    gap: 8,
    backgroundColor: colors.accent[500],
  },
  label: {
    color: colors.background.primary,
    fontFamily: fontFamilies.signikaMedium,
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 16,
    letterSpacing: 0.4,
  },
  icon: {
    width: 12,
    height: 12,
  },
});
