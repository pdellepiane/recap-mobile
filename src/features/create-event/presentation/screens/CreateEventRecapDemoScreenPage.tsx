import { CreateEventRecapIncludedDialog } from '../components/CreateEventRecapIncludedDialog';
import { useCreateEventRecapDemo } from '../hooks/useCreateEventRecapDemo';
import { EventRecapViewer } from '@/src/features/event-detail/presentation/components/recap/EventRecapViewer';
import { useTranslation } from '@/src/i18n';

export function CreateEventRecapDemoScreenPage() {
  const { t } = useTranslation();
  const screen = useCreateEventRecapDemo();

  if (!screen.slide) {
    return null;
  }

  return (
    <>
      <EventRecapViewer
        panGesture={screen.panGesture}
        dimmerStyle={screen.dimmerStyle}
        frostStyle={screen.frostStyle}
        mediaShellStyle={screen.mediaShellStyle}
        contentPinStyle={screen.contentPinStyle}
        chromeStyle={screen.chromeStyle}
        slide={screen.slide}
        backdropImageUrl={screen.backdropImageUrl}
        tapStripTop={screen.tapStripTop}
        tapStripBottom={screen.tapStripBottom}
        topInset={screen.insets.top}
        bottomInset={screen.insets.bottom}
        slideIds={screen.slideIds}
        currentIndex={screen.currentIndex}
        progress={screen.progress}
        mediaProgress={screen.progress}
        captureTargetRef={screen.captureTargetRef}
        isOrganizer={false}
        isGroupVisibleToGuests
        isTogglingVisibility={false}
        onGoPrev={screen.onGoPrev}
        onGoNext={screen.onGoNext}
        onPauseProgress={screen.pauseProgress}
        onResumeProgress={screen.resumeProgress}
        onClose={screen.onClose}
        isSharing={false}
        sharePlayback={false}
        onShare={screen.onShare}
        onOpenVisibilitySheet={() => undefined}
      />
      <CreateEventRecapIncludedDialog
        visible={screen.shareInfoVisible}
        title={t('createEvent.demoShareTitle')}
        body={t('createEvent.demoShareBody')}
        onClose={screen.onCloseShareInfo}
      />
    </>
  );
}
