import type { RecapPhoto } from '@/src/features/event-detail/data/eventRecap';
import { useLayoutEffect, useRef, useState } from 'react';
import { Animated as RNAnimated, Easing as RNEasing } from 'react-native';
import {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

const SLIDE_MS = 520;
const LIKES_COUNT_MS = 860;
const SLIDE_EASING = Easing.bezier(0.22, 1, 0.36, 1);
/** Likes card first-enter travel (bottom → rest). */
const LIKES_CARD_TRAVEL = 56;
const LIKES_COUNT_TRAVEL = 24;
const LIKES_COUNT_SPIN = 72;

export type RecapTopPhotoBeat = {
  photo: RecapPhoto;
  isMostLiked: boolean;
};

/** Previous still parked on the left while the next one slides into the center. */
export type RecapTopPhotoLeading = { kind: 'none' } | { kind: 'photo'; beat: RecapTopPhotoBeat };

/**
 * The first still is already centered. Each next still enters from the right
 * screen edge while the current one leaves through the left screen edge.
 * Likes card rises once. Likes count rolls on every still. Share capture snaps.
 */
export function useRecapTopPhotosCarousel(
  photo: RecapPhoto,
  isMostLiked: boolean,
  photoW: number,
  screenW: number,
  animate: boolean,
) {
  const restX = Math.max(0, Math.round((screenW - photoW) / 2));
  const enterX = screenW;
  const exitX = -photoW;
  const canSlide = animate && photoW > 0 && screenW > photoW;
  const outgoingX = useRef(new RNAnimated.Value(restX)).current;
  const incomingX = useRef(new RNAnimated.Value(restX)).current;
  const likesCardY = useSharedValue(animate ? LIKES_CARD_TRAVEL : 0);
  const likesCountRoll = useSharedValue(animate ? 0 : 1);
  const [leading, setLeading] = useState<RecapTopPhotoLeading>({ kind: 'none' });
  const [incoming, setIncoming] = useState<RecapTopPhotoBeat>({ photo, isMostLiked });
  const shownIdRef = useRef<string | null>(null);
  const incomingRef = useRef(incoming);
  incomingRef.current = incoming;

  useLayoutEffect(() => {
    const easing = RNEasing.bezier(0.22, 1, 0.36, 1);
    outgoingX.stopAnimation();
    incomingX.stopAnimation();
    if (!canSlide || leading.kind === 'none') {
      outgoingX.setValue(restX);
      incomingX.setValue(restX);
      return;
    }
    outgoingX.setValue(restX);
    incomingX.setValue(enterX);
    RNAnimated.parallel([
      RNAnimated.timing(outgoingX, {
        toValue: exitX,
        duration: SLIDE_MS,
        easing,
        useNativeDriver: false,
      }),
      RNAnimated.timing(incomingX, {
        toValue: restX,
        duration: SLIDE_MS,
        easing,
        useNativeDriver: false,
      }),
    ]).start();
  }, [canSlide, enterX, exitX, incoming.photo.id, incomingX, leading, outgoingX, restX]);

  useLayoutEffect(() => {
    const shouldAnimate = canSlide;
    const isFirst = shownIdRef.current === null;
    const changed = shownIdRef.current !== photo.id;

    if (!changed) {
      if (!shouldAnimate) {
        outgoingX.stopAnimation();
        incomingX.stopAnimation();
        outgoingX.setValue(restX);
        incomingX.setValue(restX);
        likesCardY.value = 0;
        likesCountRoll.value = 1;
        setLeading({ kind: 'none' });
      }
      return;
    }

    shownIdRef.current = photo.id;

    if (!shouldAnimate) {
      outgoingX.stopAnimation();
      incomingX.stopAnimation();
      outgoingX.setValue(restX);
      incomingX.setValue(restX);
      likesCardY.value = 0;
      likesCountRoll.value = 1;
      setLeading({ kind: 'none' });
      setIncoming({ photo, isMostLiked });
      return;
    }

    likesCountRoll.value = withSequence(
      withTiming(0, { duration: 0 }),
      withTiming(1, { duration: LIKES_COUNT_MS, easing: SLIDE_EASING }),
    );

    if (isFirst) {
      likesCardY.value = withSequence(
        withTiming(LIKES_CARD_TRAVEL, { duration: 0 }),
        withTiming(0, { duration: SLIDE_MS, easing: SLIDE_EASING }),
      );
      return;
    }

    if (isMostLiked) {
      outgoingX.stopAnimation();
      incomingX.stopAnimation();
      outgoingX.setValue(restX);
      incomingX.setValue(restX);
      likesCardY.value = 0;
      likesCountRoll.value = 1;
      setLeading({ kind: 'none' });
      setIncoming({ photo, isMostLiked });
      return;
    }

    setLeading({ kind: 'photo', beat: incomingRef.current });
    setIncoming({ photo, isMostLiked });
  }, [canSlide, incomingX, isMostLiked, likesCardY, likesCountRoll, outgoingX, photo, restX]);

  const likesCardStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: likesCardY.value }],
  }));
  const incomingLikesCountStyle = useAnimatedStyle(() => ({
    transform: [
      { perspective: 280 },
      { translateY: interpolate(likesCountRoll.value, [0, 1], [LIKES_COUNT_TRAVEL, 0]) },
      { rotateX: `${interpolate(likesCountRoll.value, [0, 1], [LIKES_COUNT_SPIN, 0])}deg` },
    ],
  }));
  const outgoingLikesCountStyle = useAnimatedStyle(() => ({
    transform: [
      { perspective: 280 },
      { translateY: interpolate(likesCountRoll.value, [0, 1], [0, -LIKES_COUNT_TRAVEL]) },
      { rotateX: `${interpolate(likesCountRoll.value, [0, 1], [0, -LIKES_COUNT_SPIN])}deg` },
    ],
  }));

  return {
    leading,
    incoming,
    outgoingX,
    incomingX,
    likesCardStyle,
    incomingLikesCountStyle,
    outgoingLikesCountStyle,
  };
}
