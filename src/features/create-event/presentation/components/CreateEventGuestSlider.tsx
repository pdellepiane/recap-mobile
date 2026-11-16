import {
  CREATE_EVENT_GUEST_MAX,
  CREATE_EVENT_GUEST_STEPS,
  snapCreateEventGuests,
} from '@/src/features/create-event/data/createEventDraft';
import { colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { useRef, useState } from 'react';
import { PanResponder, StyleSheet, Text, View } from 'react-native';

type Props = {
  value: number;
  onChange: (value: number) => void;
};

const THUMB = 32;
const TRACK = 6;
const BUBBLE_HEIGHT = 36;
const TAIL_HEIGHT = 6;
const TAIL_WIDTH = 12;
const TICK_WIDTH = 3;
/** Steps are spaced evenly along the track, not proportionally to guest count. */
const LAST_STEP = CREATE_EVENT_GUEST_STEPS.length - 1;
/** Intermediate steps (the first and last are the scale labels). */
const TICK_RATIOS = CREATE_EVENT_GUEST_STEPS.slice(1, -1).map((_, index) => (index + 1) / LAST_STEP);

function ratioForGuests(guests: number): number {
  const index = CREATE_EVENT_GUEST_STEPS.indexOf(
    snapCreateEventGuests(guests) as (typeof CREATE_EVENT_GUEST_STEPS)[number],
  );
  return Math.max(0, index) / LAST_STEP;
}

function guestsForRatio(ratio: number): number {
  return CREATE_EVENT_GUEST_STEPS[Math.round(ratio * LAST_STEP)];
}

export function CreateEventGuestSlider({ value, onChange }: Props) {
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const widthRef = useRef(1);
  const trackRef = useRef<View>(null);
  const trackPageX = useRef(0);
  const [width, setWidth] = useState(1);
  const [bubbleWidth, setBubbleWidth] = useState(44);
  const snapped = snapCreateEventGuests(value);
  const ratio = ratioForGuests(snapped);

  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (event) => {
        const pageX = event.nativeEvent.pageX;
        applyX(pageX - trackPageX.current);
        trackRef.current?.measureInWindow((x) => {
          trackPageX.current = x;
          applyX(pageX - x);
        });
      },
      onPanResponderMove: (event) => {
        applyX(event.nativeEvent.pageX - trackPageX.current);
      },
    }),
  ).current;

  function applyX(x: number) {
    const track = widthRef.current;
    if (track <= 0) {
      return;
    }
    const nextRatio = Math.min(1, Math.max(0, x / track));
    onChangeRef.current(guestsForRatio(nextRatio));
  }

  const center = ratio * width;
  const thumbLeft = Math.min(Math.max(center - THUMB / 2, 0), Math.max(width - THUMB, 0));
  const bubbleLeft = Math.min(
    Math.max(center - bubbleWidth / 2, 0),
    Math.max(width - bubbleWidth, 0),
  );
  const tailLeft = Math.min(
    Math.max(center - TAIL_WIDTH / 2, bubbleLeft + 8),
    Math.max(bubbleLeft + 8, bubbleLeft + bubbleWidth - TAIL_WIDTH - 8),
  );

  return (
    <View style={styles.wrap}>
      <View
        style={[styles.bubble, { left: bubbleLeft }]}
        onLayout={(event) => {
          const next = event.nativeEvent.layout.width;
          if (next > 0 && next !== bubbleWidth) {
            setBubbleWidth(next);
          }
        }}
      >
        <Text style={styles.bubbleText}>{snapped}</Text>
      </View>
      <View style={[styles.tail, { left: tailLeft }]} />
      <View
        ref={trackRef}
        style={styles.trackHit}
        onLayout={(event) => {
          const next = event.nativeEvent.layout.width;
          widthRef.current = next;
          setWidth(next);
          trackRef.current?.measureInWindow((x) => {
            trackPageX.current = x;
          });
        }}
        {...pan.panHandlers}
      >
        <View style={styles.track}>
          <View style={[styles.fill, { width: center }]} />
        </View>
        <View style={[styles.thumb, { left: thumbLeft }]} />
      </View>
      <View style={styles.scale}>
        <Text style={styles.scaleText}>{CREATE_EVENT_GUEST_STEPS[0]}</Text>
        <Text style={styles.scaleText}>{CREATE_EVENT_GUEST_MAX}</Text>
        {TICK_RATIOS.map((tickRatio) => (
          <View
            key={tickRatio}
            style={[styles.tick, { left: tickRatio * width - TICK_WIDTH / 2 }]}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingTop: BUBBLE_HEIGHT + TAIL_HEIGHT + 4,
  },
  bubble: {
    position: 'absolute',
    top: 0,
    minWidth: 44,
    height: BUBBLE_HEIGHT,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: colors.neutral.onLime,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bubbleText: {
    color: colors.neutral.primary,
    fontFamily: fontFamilies.signikaBold,
    fontSize: 18,
    lineHeight: 22,
    fontWeight: '700',
  },
  tail: {
    position: 'absolute',
    top: BUBBLE_HEIGHT - 1,
    width: 0,
    height: 0,
    borderLeftWidth: TAIL_WIDTH / 2,
    borderRightWidth: TAIL_WIDTH / 2,
    borderTopWidth: TAIL_HEIGHT,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: colors.neutral.onLime,
  },
  trackHit: {
    height: THUMB,
    justifyContent: 'center',
  },
  track: {
    height: TRACK,
    borderRadius: TRACK / 2,
    backgroundColor: colors.background.primary,
    overflow: 'hidden',
  },
  fill: {
    height: TRACK,
    backgroundColor: colors.accent[500],
  },
  thumb: {
    position: 'absolute',
    width: THUMB,
    height: THUMB,
    borderRadius: THUMB / 2,
    backgroundColor: colors.accent[500],
    borderWidth: 8,
    borderColor: colors.neutral.primary,
  },
  scale: {
    height: 20,
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  scaleText: {
    color: colors.neutral.primary,
    fontFamily: fontFamilies.signikaRegular,
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '400',
  },
  tick: {
    position: 'absolute',
    width: TICK_WIDTH,
    height: 8,
    borderRadius: 2,
    backgroundColor: colors.neutral.disabled,
  },
});
