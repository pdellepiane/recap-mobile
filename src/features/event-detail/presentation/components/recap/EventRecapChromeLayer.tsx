import { EventRecapBottomChrome } from './EventRecapBottomChrome';
import { EventRecapHiddenSectionBar } from './EventRecapHiddenSectionBar';
import { EventRecapTopChrome } from './EventRecapTopChrome';
import type { RecapGroupKey } from '@/src/features/event-detail/data/eventRecap';
import { useTranslation } from '@/src/i18n';
import { StoriesChrome } from '@/src/ui';
import { StyleSheet } from 'react-native';
import Animated from 'react-native-reanimated';

type Props = {
  enterStyle: object;
  chromeStyle: object;
  tapStripTop: number;
  tapStripBottom: number;
  topInset: number;
  bottomInset: number;
  slideIds: readonly string[];
  currentIndex: number;
  progress: number;
  group: RecapGroupKey;
  isOrganizer: boolean;
  isGroupVisibleToGuests: boolean;
  isTogglingVisibility: boolean;
  light?: boolean;
  onGoPrev: () => void;
  onGoNext: () => void;
  onPauseProgress: () => void;
  onResumeProgress: () => void;
  onClose: () => void;
  isSharing: boolean;
  onShare: () => void;
  onOpenVisibilitySheet: () => void;
};

/** Progress, close, logo, tap zones, and share — fades in after the photo. */
export function EventRecapChromeLayer({
  enterStyle,
  chromeStyle,
  tapStripTop,
  tapStripBottom,
  topInset,
  bottomInset,
  slideIds,
  currentIndex,
  progress,
  group,
  isOrganizer,
  isGroupVisibleToGuests,
  isTogglingVisibility,
  light,
  onGoPrev,
  onGoNext,
  onPauseProgress,
  onResumeProgress,
  onClose,
  isSharing,
  onShare,
  onOpenVisibilitySheet,
}: Props) {
  const { t } = useTranslation();

  return (
    <Animated.View style={[styles.enterWrap, enterStyle]} pointerEvents="box-none">
      <StoriesChrome
        chromeStyle={chromeStyle}
        tapStripTop={tapStripTop}
        tapStripBottom={tapStripBottom}
        onGoPrev={onGoPrev}
        onGoNext={onGoNext}
        onPauseProgress={onPauseProgress}
        onResumeProgress={onResumeProgress}
        prevAccessibilityLabel={t('recap.prev')}
        nextAccessibilityLabel={t('recap.next')}
        holdToPauseAccessibilityLabel={t('recap.holdToPause')}
        header={
          <EventRecapTopChrome
            chromeStyle={chromeStyle}
            topInset={topInset}
            slideIds={slideIds}
            currentIndex={currentIndex}
            progress={progress}
            group={group}
            light={light}
            preparingShare={isSharing}
            onClose={onClose}
          />
        }
        footer={
          isOrganizer && !isGroupVisibleToGuests ? (
            <EventRecapHiddenSectionBar
              chromeStyle={chromeStyle}
              bottomInset={bottomInset}
              isTogglingVisibility={isTogglingVisibility}
              onShowPress={onOpenVisibilitySheet}
            />
          ) : (
            <EventRecapBottomChrome
              chromeStyle={chromeStyle}
              bottomInset={bottomInset}
              isOrganizer={isOrganizer}
              isTogglingVisibility={isTogglingVisibility}
              light={light}
              isSharing={isSharing}
              onShare={onShare}
              onHidePress={onOpenVisibilitySheet}
            />
          )
        }
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  enterWrap: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 4,
  },
});
