import analytics from '@/src/core/analytics';
import { eventRepository } from '@/src/core/di/container';
import { isApiRequestError } from '@/src/core/http/ApiRequestError';
import { isAbortError } from '@/src/core/http/isAbortError';
import {
  clearSinEnvolturasEventsPreview,
  peekSinEnvolturasEventsPreview,
  sinEnvolturasDateBadge,
  type SinEnvolturasHostEvent,
} from '@/src/features/events/data/sinEnvolturasEvents';
import { useTranslation } from '@/src/i18n';
import { useCoordinator } from '@/src/navigation/useCoordinator';
import { showUserToast } from '@/src/ui';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useMemo, useRef, useState } from 'react';

export type SinEnvolturasEventCardModel = {
  id: string;
  name: string;
  coverImageUrl: string | null;
  day: string;
  month: string;
  importing: boolean;
};

function toastMessage(error: unknown, fallback: string): string {
  if (isApiRequestError(error)) {
    return error.message.trim() || fallback;
  }
  if (error instanceof Error && error.message.trim()) {
    return error.message.trim();
  }
  return fallback;
}

export function useSinEnvolturasEventsScreen() {
  const { t, i18n } = useTranslation();
  const { goToCreateEvent, closeSinEnvolturasEventsAndOpenDetail, replaceWithCreateEvent } =
    useCoordinator();
  const [events, setEvents] = useState<SinEnvolturasHostEvent[]>(
    () => peekSinEnvolturasEventsPreview() ?? [],
  );
  const [loading, setLoading] = useState(events.length === 0);
  /** Create already loaded this list before opening the screen. */
  const skipStagedFocusLoad = useRef(events.length > 0);
  const [refreshing, setRefreshing] = useState(false);
  const [importingId, setImportingId] = useState<string | null>(null);
  const importingRef = useRef<string | null>(null);
  const listGeneration = useRef(0);
  const refreshAbortRef = useRef<AbortController | null>(null);

  const reloadEvents = useCallback(
    async (signal: AbortSignal, generation: number) => {
      let stopLoading = true;
      try {
        const list = await eventRepository.listSinEnvolturasEvents({ signal });
        if (signal.aborted || generation !== listGeneration.current) {
          return;
        }
        if (list.length === 0) {
          stopLoading = false;
          replaceWithCreateEvent();
          return;
        }
        setEvents(list);
      } catch (error) {
        if (signal.aborted || isAbortError(error) || generation !== listGeneration.current) {
          return;
        }
        showUserToast(toastMessage(error, t('createEvent.sinEnvolturasListFailed')));
      } finally {
        if (!signal.aborted && stopLoading && generation === listGeneration.current) {
          setLoading(false);
        }
      }
    },
    [replaceWithCreateEvent, t],
  );

  useFocusEffect(
    useCallback(() => {
      if (skipStagedFocusLoad.current) {
        skipStagedFocusLoad.current = false;
        clearSinEnvolturasEventsPreview();
        return () => {
          refreshAbortRef.current?.abort();
          refreshAbortRef.current = null;
          setRefreshing(false);
        };
      }
      const controller = new AbortController();
      void reloadEvents(controller.signal, listGeneration.current);
      return () => {
        controller.abort();
        refreshAbortRef.current?.abort();
        refreshAbortRef.current = null;
        setRefreshing(false);
      };
    }, [reloadEvents]),
  );

  const onRefresh = useCallback(() => {
    if (importingRef.current) {
      return;
    }
    const controller = new AbortController();
    refreshAbortRef.current?.abort();
    refreshAbortRef.current = controller;
    const generation = ++listGeneration.current;
    setRefreshing(true);
    void reloadEvents(controller.signal, generation).finally(() => {
      if (refreshAbortRef.current !== controller) {
        return;
      }
      refreshAbortRef.current = null;
      setRefreshing(false);
    });
  }, [reloadEvents]);

  const cards: SinEnvolturasEventCardModel[] = useMemo(
    () =>
      events.map((event) => {
        const badge = sinEnvolturasDateBadge(
          event.datetime,
          event.timezone,
          event.withTime,
          i18n.language,
        );
        return {
          id: event.id,
          name: event.name,
          coverImageUrl: event.coverImageUrl,
          day: badge.day,
          month: badge.month,
          importing: importingId === event.id,
        };
      }),
    [events, i18n.language, importingId],
  );

  const onCreateNew = useCallback(() => {
    goToCreateEvent();
  }, [goToCreateEvent]);

  const onImport = useCallback(
    (eventId: string) => {
      if (importingRef.current) {
        return;
      }
      const event = events.find((item) => item.id === eventId);
      if (!event) {
        return;
      }
      if (event.imported && event.recapEventId) {
        closeSinEnvolturasEventsAndOpenDetail(event.recapEventId);
        return;
      }

      importingRef.current = eventId;
      setImportingId(eventId);
      void (async () => {
        try {
          const imported = await eventRepository.importSinEnvolturasEvent(event.id);
          if (!imported) {
            showUserToast(t('createEvent.importFailed'));
            return;
          }
          listGeneration.current += 1;
          setEvents((current) =>
            current.map((item) =>
              item.id === event.id ? { ...item, imported: true, recapEventId: imported.id } : item,
            ),
          );
          void analytics.trackEvent(analytics.events.sin_envolturas_event_imported, {
            what: 'sin_envolturas_event_imported',
            why: 'user_import_event',
            sin_envolturas_event_id: event.id,
            recap_event_id: imported.id,
          });
          closeSinEnvolturasEventsAndOpenDetail(imported.id);
        } catch (error) {
          if (isAbortError(error)) {
            return;
          }
          showUserToast(toastMessage(error, t('createEvent.importFailed')));
        } finally {
          importingRef.current = null;
          setImportingId(null);
        }
      })();
    },
    [closeSinEnvolturasEventsAndOpenDetail, events, t],
  );

  return {
    loading,
    refreshing,
    events: cards,
    importing: importingId != null,
    onImport,
    onCreateNew,
    onRefresh,
  };
}
