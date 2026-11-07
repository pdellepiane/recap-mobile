import { colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

type Props = {
  dot: string;
  label: string;
};

export const EventDetailHeroStatus = memo(function EventDetailHeroStatus({ dot, label }: Props) {
  return (
    <View style={styles.heroStatusRow} accessibilityRole="text" accessibilityLabel={label}>
      <View style={[styles.heroStatusDot, { backgroundColor: dot }]} />
      <Text style={styles.heroStatusLabel}>{label}</Text>
    </View>
  );
});

const styles = StyleSheet.create({
  heroStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 12,
    marginBottom: 8,
    paddingHorizontal: 20,
  },
  heroStatusDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  heroStatusLabel: {
    color: colors.neutral.lightest,
    fontFamily: fontFamilies.signikaRegular,
    fontSize: 14,
    fontWeight: '400',
    lineHeight: 20,
  },
});
