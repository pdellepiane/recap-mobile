import { EventRecapLoading } from '../components/recap/EventRecapLoading';
import { EventRecapViewer } from '../components/recap/EventRecapViewer';
import { EventRecapVisibilitySheet } from '../components/recap/EventRecapVisibilitySheet';
import { EventStoriesFallback } from '../components/stories/EventStoriesFallback';
import { useEventRecapScreen } from '../hooks/useEventRecapScreen';
import { useTranslation } from '@/src/i18n';

type Props = {
  eventId: string;
};

export function EventRecapScreenPage({ eventId }: Props) {
  const { t } = useTranslation();
  const {
    insets,
    goBack,
    isLoading,
    bundle,
    slideCount,
    currentIndex,
    progress,
    mediaProgress,
    captureTargetRef,
    goPrev,
    goNext,
    panGesture,
    dimmerStyle,
    frostStyle,
    mediaShellStyle,
    contentPinStyle,
    chromeStyle,
    slide,
    backdropImageUrl,
    slideIds,
    isOrganizer,
    isGroupVisibleToGuests,
    isTogglingVisibility,
    isVisibilitySheetOpen,
    visibilitySheetHidesGroup,
    tapStripTop,
    tapStripBottom,
    pauseProgress,
    resumeProgress,
    isProgressHeld,
    setMediaWaiting,
    isSharing,
    sharePlayback,
    onSharePress,
    onOpenVisibilitySheet,
    onCloseVisibilitySheet,
    onConfirmVisibilitySheet,
  } = useEventRecapScreen(eventId);

  if (isLoading) {
    return <EventRecapLoading />;
  }

  if (!bundle || slideCount === 0 || !slide) {
    return (
      <EventStoriesFallback topInset={insets.top} onBack={goBack} message={t('recap.empty')} />
    );
  }

  return (
    <>
      <EventRecapViewer
        panGesture={panGesture}
        dimmerStyle={dimmerStyle}
        frostStyle={frostStyle}
        mediaShellStyle={mediaShellStyle}
        contentPinStyle={contentPinStyle}
        chromeStyle={chromeStyle}
        slide={slide}
        backdropImageUrl={backdropImageUrl}
        tapStripTop={tapStripTop}
        tapStripBottom={tapStripBottom}
        topInset={insets.top}
        bottomInset={insets.bottom}
        slideIds={slideIds}
        currentIndex={currentIndex}
        progress={progress}
        mediaProgress={mediaProgress}
        captureTargetRef={captureTargetRef}
        isOrganizer={isOrganizer}
        isGroupVisibleToGuests={isGroupVisibleToGuests}
        isTogglingVisibility={isTogglingVisibility}
        onGoPrev={goPrev}
        onGoNext={goNext}
        onPauseProgress={pauseProgress}
        onResumeProgress={resumeProgress}
        isProgressHeld={isProgressHeld}
        onMediaWaiting={setMediaWaiting}
        onClose={goBack}
        isSharing={isSharing}
        sharePlayback={sharePlayback}
        onShare={onSharePress}
        onOpenVisibilitySheet={onOpenVisibilitySheet}
      />
      {isOrganizer ? (
        <EventRecapVisibilitySheet
          visible={isVisibilitySheetOpen}
          isGroupVisibleToGuests={visibilitySheetHidesGroup}
          isSubmitting={isTogglingVisibility}
          onClose={onCloseVisibilitySheet}
          onConfirm={onConfirmVisibilitySheet}
        />
      ) : null}
    </>
  );
}
