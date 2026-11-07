import { colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { memo } from 'react';
import { StyleSheet, Text } from 'react-native';

type Props = {
  title: string;
};

export const EventDetailHeroTitle = memo(function EventDetailHeroTitle({ title }: Props) {
  return <Text style={styles.eventTitle}>{title}</Text>;
});

const styles = StyleSheet.create({
  eventTitle: {
    color: colors.neutral.primary,
    fontSize: 28,
    fontWeight: '500',
    lineHeight: 36,
    textAlign: 'center',
    fontFamily: fontFamilies.medium,
    marginBottom: 20,
  },
});
