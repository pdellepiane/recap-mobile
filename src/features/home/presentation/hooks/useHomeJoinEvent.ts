import analytics from '@/src/core/analytics';
import { useCoordinator } from '@/src/navigation/useCoordinator';
import { useCallback, useState } from 'react';

export function useHomeJoinEvent() {
  const { goToHomeQrScanner, goToJoinEventCode } = useCoordinator();
  const [isJoinEventSheetOpen, setIsJoinEventSheetOpen] = useState(false);

  const onOpenJoinEvent = useCallback(() => {
    void analytics.trackAction('open_join_event_sheet', {
      what: 'home_join_event_sheet',
      why: 'join_event',
    });
    setIsJoinEventSheetOpen(true);
  }, []);

  const onJoinEventSheetClose = useCallback(() => {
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
