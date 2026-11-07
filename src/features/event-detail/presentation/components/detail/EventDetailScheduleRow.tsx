import { colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

type Props = {
  label: string;
  children: ReactNode;
  stacked?: boolean;
};

export function EventDetailScheduleRow({ label, children, stacked = false }: Props) {
  return (
    <View style={[styles.row, stacked && styles.stacked]}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.chips}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
    gap: 12,
  },
  stacked: {
    marginBottom: 16,
  },
  label: {
    color: colors.neutral.primary,
    fontFamily: fontFamilies.signikaLight,
    fontSize: 18,
    fontWeight: '300',
  },
  chips: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 48,
  },
});
