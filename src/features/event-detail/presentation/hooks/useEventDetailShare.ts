import analytics from '@/src/core/analytics';
import type { Event } from '@/src/domain/entities';
import { useCallback, useState } from 'react';
import { Share } from 'react-native';

type Params = {
  eventId: string;
  event: Event | null | undefined;
};

export function useEventDetailShare({ eventId, event }: Params) {
  const [isShareSheetOpen, setIsShareSheetOpen] = useState(false);

  const onSharePress = useCallback(() => {
    void analytics.trackEvent(analytics.events.open_share_sheet, {
      what: 'share_sheet_opened',
      why: 'user_share',
    });
    void analytics.trackEvent(analytics.events.modal_opened, {
      what: 'share_modal_opened',
      why: 'user_share',
    });
    setIsShareSheetOpen(true);
  }, [eventId]);

  const onShareSheetClose = useCallback(() => {
    void analytics.trackEvent(analytics.events.tap_close_modal, {
      what: 'share_modal_close_button',
      why: 'user_dismiss',
    });
    void analytics.trackEvent(analytics.events.modal_closed, {
      what: 'share_modal_closed',
      why: 'user_action',
    });
    setIsShareSheetOpen(false);
  }, []);

  const onShareConfirm = useCallback(async () => {
    if (!event) {
      return;
    }
    const chunks = [event.title, event.date, event.location, event.shareUrl]
      .map((v) => v?.trim())
      .filter(Boolean);
    const message = chunks.join('\n');
    if (!message) {
      return;
    }
    try {
      await Share.share({
        title: event.title,
        message,
      });
    } catch {
      // Native share can be cancelled or unavailable; either way the sheet should close.
    } finally {
      setIsShareSheetOpen(false);
    }
  }, [event]);

  const onShareConfirmPress = useCallback(() => {
    void onShareConfirm();
  }, [onShareConfirm]);

  return {
    isShareSheetOpen,
    onSharePress,
    onShareSheetClose,
    onShareConfirm,
    onShareConfirmPress,
    handlers: {
      onSharePress,
      onShareSheetClose,
      onShareConfirm,
      onShareConfirmPress,
    },
  };
}
