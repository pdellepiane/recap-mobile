import {
  padTimeWheelValue,
  TIME_WHEEL_CENTER_OFFSET,
  TIME_WHEEL_ITEM_HEIGHT,
  TIME_WHEEL_VISIBLE_ROWS,
} from './eventDetailTimeWheelLayout';
import { colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { useEffect, useRef } from 'react';
import { ScrollView, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

type Props = {
  values: readonly number[];
  selected: number;
  onChange: (value: number) => void;
  style?: StyleProp<ViewStyle>;
};

export function EventDetailScheduleTimeWheelColumn({ values, selected, onChange, style }: Props) {
  const ref = useRef<ScrollView>(null);
  const index = Math.max(0, values.indexOf(selected));

  useEffect(() => {
    ref.current?.scrollTo({ y: index * TIME_WHEEL_ITEM_HEIGHT, animated: false });
  }, [index]);

  return (
    <ScrollView
      ref={ref}
      style={[styles.column, style]}
      nestedScrollEnabled
      showsVerticalScrollIndicator={false}
      snapToInterval={TIME_WHEEL_ITEM_HEIGHT}
      decelerationRate="fast"
      contentContainerStyle={styles.content}
      onMomentumScrollEnd={(event) => {
        const next = Math.round(event.nativeEvent.contentOffset.y / TIME_WHEEL_ITEM_HEIGHT);
        const clamped = Math.min(values.length - 1, Math.max(0, next));
        onChange(values[clamped] ?? selected);
      }}
    >
      {values.map((value, valueIndex) => {
        const distance = Math.abs(valueIndex - index);
        return (
          <View key={value} style={styles.item}>
            <Text
              style={[
                styles.text,
                distance === 0 && styles.textActive,
                distance === 1 && styles.textNear,
                distance > 1 && styles.textFar,
              ]}
            >
              {padTimeWheelValue(value)}
            </Text>
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  column: {
    width: 32,
    height: TIME_WHEEL_ITEM_HEIGHT * TIME_WHEEL_VISIBLE_ROWS,
  },
  content: {
    paddingVertical: TIME_WHEEL_CENTER_OFFSET,
  },
  item: {
    height: TIME_WHEEL_ITEM_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontFamily: fontFamilies.signikaLight,
    fontWeight: '300',
    fontSize: 27,
    lineHeight: 38,
  },
  textActive: {
    color: colors.neutral.primary,
    fontSize: 32,
  },
  textNear: {
    color: colors.overlay.white55,
    fontSize: 27,
  },
  textFar: {
    color: colors.overlay.white35,
    fontSize: 24,
  },
});
