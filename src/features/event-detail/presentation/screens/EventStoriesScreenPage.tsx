import { EventMediaVideo } from '../components/EventMediaVideo';
import { EventRecapDimmer } from '../components/recap/EventRecapDimmer';
import { EventRecapMedia } from '../components/recap/EventRecapMedia';
import { EventStoriesChrome } from '../components/stories/EventStoriesChrome';
import { EventStoriesFallback } from '../components/stories/EventStoriesFallback';
import { useEventStoriesScreen } from '../hooks/useEventStoriesScreen';
import { useTranslation } from '@/src/i18n';
import { Pressable, StatusBar, StyleSheet, useWindowDimensions, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated, { FadeIn } from 'react-native-reanimated';

type Props = {
  eventId: string;
};

export function EventStoriesScreenPage({ eventId }: Props) {
  const { t } = useTranslation();
  const { width: screenW, height: screenH } = useWindowDimensions();
  const {
    insets,
    goBack,
    isLoading,
    isReady,
    bundle,
    slideCount,
    currentIndex,
    progress,
    goPrev,
    goNext,
    panGesture,
    dimmerStyle,
    frostStyle,
    mediaShellStyle,
    contentPinStyle,
    chromeStyle,
    vote,
    slide,
    tapStripTop,
    tapStripBottom,
    setVote,
    pauseProgress,
    resumeProgress,
    isHeld,
    setMediaWaiting,
  } = useEventStoriesScreen(eventId);

  if (!isReady || !bundle) {
    if (!isLoading && (!bundle || slideCount === 0)) {
      return <EventStoriesFallback topInset={insets.top} onBack={goBack} />;
    }
    return <View style={[styles.root, { width: screenW, height: screenH }]} />;
  }

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View
        entering={FadeIn.duration(240)}
        style={[styles.root, { width: screenW, height: screenH }]}
        collapsable={false}
      >
        <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
        <EventRecapDimmer
          swipeStyle={dimmerStyle}
          frostStyle={frostStyle}
          imageUrl={slide?.imageUrl}
        />
        <Animated.View style={[styles.mediaClip, mediaShellStyle]} collapsable={false}>
          <Animated.View style={contentPinStyle} pointerEvents="box-none">
            <Pressable
              style={styles.mediaPressable}
              onPressIn={pauseProgress}
              onPressOut={resumeProgress}
              accessibilityRole="button"
              accessibilityLabel={t('stories.holdToPause')}
            >
              {slide?.videoUrl ? (
                <EventMediaVideo
                  key={slide.id}
                  uri={slide.videoUrl}
                  posterUri={slide.imageUrl}
                  playing={!isHeld}
                  contentFit="contain"
                  showLoadingIndicator
                  onWaitingChange={setMediaWaiting}
                />
              ) : (
                <EventRecapMedia imageUrl={slide?.imageUrl} recyclingKey={slide?.id} fitToScreen />
              )}
            </Pressable>
          </Animated.View>
        </Animated.View>

        <EventStoriesChrome
          chromeStyle={chromeStyle}
          tapStripTop={tapStripTop}
          tapStripBottom={tapStripBottom}
          topInset={insets.top}
          bottomInset={insets.bottom}
          authorAvatarUrl={bundle.authorAvatarUrl}
          authorName={bundle.authorName}
          slideIds={bundle.slides.map((s) => s.id)}
          currentIndex={currentIndex}
          progress={progress}
          vote={vote}
          onGoPrev={goPrev}
          onGoNext={goNext}
          onPauseProgress={pauseProgress}
          onResumeProgress={resumeProgress}
          onBack={goBack}
          onVote={setVote}
        />
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  mediaClip: {
    overflow: 'hidden',
    backgroundColor: 'transparent',
  },
  mediaPressable: {
    flex: 1,
    width: '100%',
    height: '100%',
    overflow: 'hidden',
  },
});
