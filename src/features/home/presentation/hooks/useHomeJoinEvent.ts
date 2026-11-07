import analytics from '@/src/core/analytics';
import { eventRepository } from '@/src/core/di/container';
import { isApiRequestError } from '@/src/core/http/ApiRequestError';
import { isAbortError } from '@/src/core/http/isAbortError';
import { stageSinEnvolturasEventsPreview } from '@/src/features/events/data/sinEnvolturasEvents';
import { useTranslation } from '@/src/i18n';
import { useCoordinator } from '@/src/navigation/useCoordinator';
import { showUserToast } from '@/src/ui';
import { useCallback, useRef, useState } from 'react';

export function useHomeJoinEvent() {
  const { t } = useTranslation();
  const { goToEventQrScanner, goToCreateEvent, goToSinEnvolturasEvents } = useCoordinator();
  const [isOpen, setIsOpen] = useState(false);
  const [isCheckingCreate, setIsCheckingCreate] = useState(false);
  const requestId = useRef(0);

  const onOpenJoinEvent = useCallback(() => {
    void analytics.trackEvent(analytics.events.open_join_event_sheet, {
      what: 'join_event_sheet_opened',
      why: 'user_join_event',
    });
    void analytics.trackEvent(analytics.events.modal_opened, {
      what: 'join_event_modal_opened',
      why: 'user_join_event',
    });
    setIsOpen(true);
  }, []);

  const onClose = useCallback(() => {
    requestId.current += 1;
    setIsCheckingCreate(false);
    void analytics.trackEvent(analytics.events.modal_closed, {
      what: 'join_event_modal_closed',
      why: 'user_action',
    });
    setIsOpen(false);
  }, []);

  const onJoinEvent = useCallback(() => {
    setIsOpen(false);
    goToEventQrScanner();
  }, [goToEventQrScanner]);

  const onCreateEvent = useCallback(() => {
    if (isCheckingCreate) {
      return;
    }
    const id = requestId.current + 1;
    requestId.current = id;
    setIsCheckingCreate(true);
    void (async () => {
      try {
        const events = await eventRepository.listSinEnvolturasEvents();
        if (requestId.current !== id) {
          return;
        }
        setIsOpen(false);
        if (events.length > 0) {
          stageSinEnvolturasEventsPreview(events);
          void analytics.trackEvent(analytics.events.sin_envolturas_events_listed, {
            what: 'sin_envolturas_events_listed',
            why: 'user_import_event',
          });
          goToSinEnvolturasEvents();
          return;
        }
        goToCreateEvent();
      } catch (error) {
        if (requestId.current !== id || isAbortError(error)) {
          return;
        }
        const message = isApiRequestError(error)
          ? error.message.trim()
          : error instanceof Error
            ? error.message.trim()
            : '';
        showUserToast(message || t('createEvent.sinEnvolturasListFailed'));
      } finally {
        if (requestId.current === id) {
          setIsCheckingCreate(false);
        }
      }
    })();
  }, [goToCreateEvent, goToSinEnvolturasEvents, isCheckingCreate, t]);

  return { isOpen, isCheckingCreate, onOpenJoinEvent, onClose, onJoinEvent, onCreateEvent };
}
