import { EventRecapChromeLayer } from './EventRecapChromeLayer';
import { EventRecapDimmer } from './EventRecapDimmer';
import { EventRecapMediaLayer } from './EventRecapMediaLayer';
import { useRecapEnterAnimation } from '../../hooks/useRecapEnterAnimation';
import type { RecapSlide } from '@/src/features/event-detail/data/eventRecap';
import type { ComponentProps } from 'react';
import { StatusBar, StyleSheet, useWindowDimensions, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated from 'react-native-reanimated';

type Props = {
  panGesture: ComponentProps<typeof GestureDetector>['gesture'];
  dimmerStyle: object;
  frostStyle: object;
  mediaShellStyle: object;
  contentPinStyle: object;
  chromeStyle: object;
  slide: RecapSlide;
  backdropImageUrl?: string;
  tapStripTop: number;
  tapStripBottom: number;
  topInset: number;
  bottomInset: number;
  slideIds: readonly string[];
  currentIndex: number;
  progress: number;
  isOrganizer: boolean;
  isGroupVisibleToGuests: boolean;
  isTogglingVisibility: boolean;
  onGoPrev: () => void;
  onGoNext: () => void;
  onPauseProgress: () => void;
  onResumeProgress: () => void;
  onClose: () => void;
  onShare: () => void;
  onOpenVisibilitySheet: () => void;
};

/** Ready recap: dimmer, photo, and chrome with enter + swipe-down gestures. */
export function EventRecapViewer({
  panGesture,
  dimmerStyle,
  frostStyle,
  mediaShellStyle,
  contentPinStyle,
  chromeStyle,
  slide,
  backdropImageUrl,
  tapStripTop,
  tapStripBottom,
  topInset,
  bottomInset,
  slideIds,
  currentIndex,
  progress,
  isOrganizer,
  isGroupVisibleToGuests,
  isTogglingVisibility,
  onGoPrev,
  onGoNext,
  onPauseProgress,
  onResumeProgress,
  onClose,
  onShare,
  onOpenVisibilitySheet,
}: Props) {
  const { width, height } = useWindowDimensions();
  const { mediaEnterStyle, chromeEnterStyle } = useRecapEnterAnimation(true);
  const lightChrome = slide.kind === 'ranking';

  return (
    <GestureDetector gesture={panGesture}>
      <View style={[styles.root, { width, height }]} collapsable={false}>
        <StatusBar
          barStyle={lightChrome ? 'dark-content' : 'light-content'}
          backgroundColor="transparent"
          translucent
        />
        <EventRecapDimmer
          swipeStyle={dimmerStyle}
          frostStyle={frostStyle}
          imageUrl={backdropImageUrl}
        />
        <Animated.View style={[styles.morphShell, mediaShellStyle]} collapsable={false}>
          <Animated.View style={contentPinStyle} pointerEvents="box-none">
            <Animated.View style={[styles.mediaFill, mediaEnterStyle]} pointerEvents="box-none">
              <EventRecapMediaLayer
                slide={slide}
                progress={progress}
                onPauseProgress={onPauseProgress}
                onResumeProgress={onResumeProgress}
              />
            </Animated.View>
            <EventRecapChromeLayer
              enterStyle={chromeEnterStyle}
              chromeStyle={chromeStyle}
              tapStripTop={tapStripTop}
              tapStripBottom={tapStripBottom}
              topInset={topInset}
              bottomInset={bottomInset}
              slideIds={slideIds}
              currentIndex={currentIndex}
              progress={progress}
              group={slide.group}
              isOrganizer={isOrganizer}
              isGroupVisibleToGuests={isGroupVisibleToGuests}
              isTogglingVisibility={isTogglingVisibility}
              light={lightChrome}
              onGoPrev={onGoPrev}
              onGoNext={onGoNext}
              onPauseProgress={onPauseProgress}
              onResumeProgress={onResumeProgress}
              onClose={onClose}
              onShare={onShare}
              onOpenVisibilitySheet={onOpenVisibilitySheet}
            />
          </Animated.View>
        </Animated.View>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: 'transparent',
    overflow: 'visible',
  },
  morphShell: {
    overflow: 'hidden',
    backgroundColor: '#000',
  },
  mediaFill: {
    ...StyleSheet.absoluteFillObject,
  },
});
