import { images } from '@/src/assets/images';
import { colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import type { ReactNode } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

type Props = {
  icon: ReactNode;
  title: string;
  body: string;
  onPress: () => void;
};

export function JoinEventOptionCard({ icon, title, body, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={title}
    >
      <View style={styles.iconWrap}>{icon}</View>
      <View style={styles.textCol}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.body}>{body}</Text>
      </View>
      <Image source={images.common.caretRight} style={styles.chevron} resizeMode="contain" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.primary,
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 14,
    marginBottom: 12,
    gap: 12,
  },
  pressed: {
    opacity: 0.86,
  },
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.background.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textCol: {
    flex: 1,
  },
  title: {
    color: colors.neutral.primary,
    fontSize: 16,
    lineHeight: 22,
    fontFamily: fontFamilies.signikaRegular,
    marginBottom: 4,
  },
  body: {
    color: colors.neutral.secondary,
    fontSize: 13,
    lineHeight: 18,
    fontFamily: fontFamilies.signikaLight,
    fontWeight: '300',
  },
  chevron: {
    width: 18,
    height: 18,
    tintColor: colors.neutral.tertiary,
  },
});
