import analytics from '@/src/core/analytics';
import { useCoordinator } from '@/src/navigation/useCoordinator';
import { useCallback, useState } from 'react';

export function useHomeJoinEvent() {
  const { goToHomeQrScanner, goToJoinEventCode } = useCoordinator();
  const [isJoinEventSheetOpen, setIsJoinEventSheetOpen] = useState(false);

  const onOpenJoinEvent = useCallback(() => {
    void analytics.trackEvent(analytics.events.open_join_event_sheet, {
      what: 'join_event_sheet_opened',
      why: 'user_join_event',
    });
    void analytics.trackEvent(analytics.events.modal_opened, {
      what: 'join_event_modal_opened',
      why: 'user_join_event',
    });
    setIsJoinEventSheetOpen(true);
  }, []);

  const onJoinEventSheetClose = useCallback(() => {
    void analytics.trackEvent(analytics.events.tap_close_modal, {
      what: 'join_event_modal_close_button',
      why: 'user_dismiss',
    });
    void analytics.trackEvent(analytics.events.modal_closed, {
      what: 'join_event_modal_closed',
      why: 'user_action',
    });
    setIsJoinEventSheetOpen(false);
  }, []);

  const onJoinEventScanQrPress = useCallback(() => {
    setIsJoinEventSheetOpen(false);
    goToHomeQrScanner();
  }, [goToHomeQrScanner]);

  const onJoinEventEnterCodePress = useCallback(() => {
    setIsJoinEventSheetOpen(false);
    goToJoinEventCode();
  }, [goToJoinEventCode]);

  return {
    isJoinEventSheetOpen,
    onOpenJoinEvent,
    onJoinEventSheetClose,
    onJoinEventScanQrPress,
    onJoinEventEnterCodePress,
  };
}
