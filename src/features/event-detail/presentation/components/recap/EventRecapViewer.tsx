import { useRecapEnterAnimation } from '../../hooks/useRecapEnterAnimation';
import { EventRecapChromeLayer } from './EventRecapChromeLayer';
import { EventRecapDimmer } from './EventRecapDimmer';
import { EventRecapMediaLayer } from './EventRecapMediaLayer';
import type { RecapSlide } from '@/src/features/event-detail/data/eventRecap';
import { useTranslation } from '@/src/i18n';
import { colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import type { ComponentProps, RefObject } from 'react';
import {
  ActivityIndicator,
  StatusBar,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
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
  mediaProgress: number;
  captureTargetRef: RefObject<View | null>;
  isOrganizer: boolean;
  isGroupVisibleToGuests: boolean;
  isTogglingVisibility: boolean;
  onGoPrev: () => void;
  onGoNext: () => void;
  onPauseProgress: () => void;
  onResumeProgress: () => void;
  /** User is holding the story (gallery videos pause too). */
  isProgressHeld?: boolean;
  /** Gallery video loading / buffering. */
  onMediaWaiting?: (waiting: boolean) => void;
  onClose: () => void;
  isSharing: boolean;
  /** True once share progress is running and the recorder is about to start. */
  sharePlayback: boolean;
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
  mediaProgress,
  captureTargetRef,
  isOrganizer,
  isGroupVisibleToGuests,
  isTogglingVisibility,
  onGoPrev,
  onGoNext,
  onPauseProgress,
  onResumeProgress,
  isProgressHeld = false,
  onMediaWaiting,
  onClose,
  isSharing,
  sharePlayback,
  onShare,
  onOpenVisibilitySheet,
}: Props) {
  const { t } = useTranslation();
  const { width, height } = useWindowDimensions();
  const { mediaEnterStyle, chromeEnterStyle } = useRecapEnterAnimation(true);
  const lightChrome = slide.kind === 'ranking';
  const preparingLabel = t('recap.sharePreparing');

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
                progress={mediaProgress}
                captureTargetRef={captureTargetRef}
                includeBrandLogo={isSharing}
                capturing={isSharing}
                sharePlayback={sharePlayback}
                topInset={topInset}
                onPauseProgress={onPauseProgress}
                onResumeProgress={onResumeProgress}
                paused={isProgressHeld}
                onMediaWaiting={onMediaWaiting}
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
              isSharing={isSharing}
              onShare={onShare}
              onOpenVisibilitySheet={onOpenVisibilitySheet}
            />
          </Animated.View>
        </Animated.View>
        {isSharing ? (
          <View
            style={styles.shareOverlay}
            accessibilityRole="progressbar"
            accessibilityLabel={preparingLabel}
          >
            <ActivityIndicator size="large" color={colors.states.active} />
            <Text style={styles.shareOverlayLabel}>{preparingLabel}</Text>
          </View>
        ) : null}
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
  shareOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 8,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
    backgroundColor: colors.overlay.black70,
  },
  shareOverlayLabel: {
    color: colors.neutral.primary,
    fontFamily: fontFamilies.semiBold,
    fontSize: 17,
    fontWeight: '600',
    lineHeight: 22,
    textAlign: 'center',
    paddingHorizontal: 32,
  },
});
