import { EventRecapDimmer } from '../components/recap/EventRecapDimmer';
import { EventStoriesChrome } from '../components/stories/EventStoriesChrome';
import { EventStoriesFallback } from '../components/stories/EventStoriesFallback';
import { useEventStoriesScreen } from '../hooks/useEventStoriesScreen';
import { useTranslation } from '@/src/i18n';
import { appendRemoteImageEpoch, useRemoteImageCacheEpoch } from '@/src/ui';
import { Image as ExpoImage } from 'expo-image';
import { Pressable, StatusBar, StyleSheet, useWindowDimensions, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated from 'react-native-reanimated';

type Props = {
  eventId: string;
};

export function EventStoriesScreenPage({ eventId }: Props) {
  const { t } = useTranslation();
  const { width: screenW, height: screenH } = useWindowDimensions();
  const mediaCacheEpoch = useRemoteImageCacheEpoch();
  const {
    insets,
    goBack,
    isLoading,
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
    chromeStyle,
    vote,
    slide,
    tapStripTop,
    tapStripBottom,
    setVote,
    pauseProgress,
    resumeProgress,
  } = useEventStoriesScreen(eventId);

  if (isLoading) {
    return <View style={[styles.root, { width: screenW, height: screenH }]} />;
  }

  if (!bundle || slideCount === 0) {
    return <EventStoriesFallback topInset={insets.top} onBack={goBack} />;
  }

  const slideImageUrl = slide?.imageUrl
    ? appendRemoteImageEpoch(slide.imageUrl, mediaCacheEpoch)
    : undefined;

  return (
    <GestureDetector gesture={panGesture}>
      <View style={[styles.root, { width: screenW, height: screenH }]} collapsable={false}>
        <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
        <EventRecapDimmer
          swipeStyle={dimmerStyle}
          frostStyle={frostStyle}
          imageUrl={slide?.imageUrl}
        />
        <Animated.View style={[styles.mediaClip, mediaShellStyle]} collapsable={false}>
          <Pressable
            style={styles.mediaPressable}
            onPressIn={pauseProgress}
            onPressOut={resumeProgress}
            accessibilityRole="button"
            accessibilityLabel={t('stories.holdToPause')}
          >
            <ExpoImage
              source={slideImageUrl ? { uri: slideImageUrl } : undefined}
              style={styles.mediaFill}
              contentFit="cover"
              recyclingKey={slide?.id}
              cachePolicy="memory-disk"
            />
          </Pressable>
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
      </View>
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
    backgroundColor: '#000',
  },
  mediaPressable: {
    flex: 1,
    width: '100%',
    height: '100%',
    overflow: 'hidden',
  },
  mediaFill: {
    width: '100%',
    height: '100%',
    backgroundColor: 'transparent',
  },
});
