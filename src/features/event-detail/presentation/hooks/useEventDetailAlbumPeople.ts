import {
  ALBUM_PERSON_NAME_MAX,
  type AlbumPerson,
} from '../../data/eventAlbumPeople';
import { eventRepository } from '@/src/core/di/container';
import { isAbortError } from '@/src/core/http/isAbortError';
import type { AlbumPhoto } from '@/src/features/event-detail/data/eventAlbum';
import { useTranslation } from '@/src/i18n';
import { showShortUserMessage } from '@/src/ui';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useMemo, useState } from 'react';

function peopleQueryKey(eventId: string) {
  return ['event', eventId, 'people'] as const;
}

export function useEventDetailAlbumPeople(eventId: string, isOrganizer: boolean) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [menuPerson, setMenuPerson] = useState<AlbumPerson | null>(null);
  const [renameOpen, setRenameOpen] = useState(false);
  const [renameDraft, setRenameDraft] = useState('');
  const [mergeOpen, setMergeOpen] = useState(false);
  const [openedPerson, setOpenedPerson] = useState<AlbumPerson | null>(null);

  const peopleQuery = useQuery({
    queryKey: peopleQueryKey(eventId),
    queryFn: ({ signal }) => eventRepository.fetchEventPeople(eventId, { signal }),
  });

  const people = peopleQuery.data ?? [];
  const visiblePeople = useMemo(() => people.filter((person) => !person.isHidden), [people]);
  const hiddenPeople = useMemo(
    () => (isOrganizer ? people.filter((person) => person.isHidden) : []),
    [isOrganizer, people],
  );

  const mediaQuery = useQuery({
    queryKey: ['event', eventId, 'people', openedPerson?.id ?? '', 'media'] as const,
    enabled: openedPerson != null,
    queryFn: async ({ signal }) => {
      const personId = openedPerson?.id;
      if (!personId) {
        return [] as AlbumPhoto[];
      }
      const first = await eventRepository.fetchEventPersonMedia(eventId, personId, { page: 1 }, { signal });
      const items = [...first.items];
      let page = first.currentPage + 1;
      let hasMore = first.hasMore;
      while (hasMore && page <= 20) {
        const next = await eventRepository.fetchEventPersonMedia(
          eventId,
          personId,
          { page },
          { signal },
        );
        items.push(...next.items);
        hasMore = next.hasMore;
        page += 1;
      }
      return items;
    },
  });

  const refreshPeople = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: peopleQueryKey(eventId) });
  }, [eventId, queryClient]);

  const patchMutation = useMutation({
    mutationFn: (body: { personId: string; name?: string; is_hidden?: boolean }) =>
      eventRepository.patchEventPerson(eventId, body.personId, {
        ...(body.name !== undefined ? { name: body.name } : {}),
        ...(body.is_hidden !== undefined ? { is_hidden: body.is_hidden } : {}),
      }),
    onSuccess: async (updated) => {
      if (!updated) {
        showShortUserMessage(t('eventDetail.albumPeopleSaveError'));
        return;
      }
      setRenameOpen(false);
      setMenuPerson(null);
      if (openedPerson?.id === updated.id) {
        setOpenedPerson(updated);
      }
      await refreshPeople();
    },
  });

  const mergeMutation = useMutation({
    mutationFn: (intoPersonId: string) => {
      if (!menuPerson) {
        return Promise.resolve(null);
      }
      return eventRepository.mergeEventPerson(eventId, menuPerson.id, intoPersonId);
    },
    onSuccess: async (updated) => {
      if (!updated) {
        showShortUserMessage(t('eventDetail.albumPeopleMergeError'));
        return;
      }
      if (openedPerson && menuPerson && openedPerson.id === menuPerson.id) {
        setOpenedPerson(updated);
      }
      setMergeOpen(false);
      setMenuPerson(null);
      await refreshPeople();
    },
  });

  const onOpenPerson = useCallback((person: AlbumPerson) => {
    setOpenedPerson(person);
  }, []);

  const onClosePerson = useCallback(() => {
    setOpenedPerson(null);
  }, []);

  const onOpenMenu = useCallback((person: AlbumPerson) => {
    setMenuPerson(person);
  }, []);

  const onCloseMenu = useCallback(() => {
    if (patchMutation.isPending || mergeMutation.isPending) {
      return;
    }
    setMenuPerson(null);
  }, [mergeMutation.isPending, patchMutation.isPending]);

  const onEditName = useCallback(() => {
    if (!menuPerson) {
      return;
    }
    setRenameDraft(menuPerson.name.slice(0, ALBUM_PERSON_NAME_MAX));
    setRenameOpen(true);
  }, [menuPerson]);

  const onCloseRename = useCallback(() => {
    if (patchMutation.isPending) {
      return;
    }
    setRenameOpen(false);
  }, [patchMutation.isPending]);

  const onSaveName = useCallback(() => {
    if (!menuPerson || patchMutation.isPending) {
      return;
    }
    const name = renameDraft.trim().slice(0, ALBUM_PERSON_NAME_MAX);
    void patchMutation.mutateAsync({ personId: menuPerson.id, name }).catch((error: unknown) => {
      if (!isAbortError(error)) {
        showShortUserMessage(t('eventDetail.albumPeopleSaveError'));
      }
    });
  }, [menuPerson, patchMutation, renameDraft, t]);

  const onToggleHidden = useCallback(() => {
    if (!menuPerson || patchMutation.isPending) {
      return;
    }
    void patchMutation
      .mutateAsync({ personId: menuPerson.id, is_hidden: !menuPerson.isHidden })
      .catch((error: unknown) => {
        if (!isAbortError(error)) {
          showShortUserMessage(t('eventDetail.albumPeopleSaveError'));
        }
      });
  }, [menuPerson, patchMutation, t]);

  const onOpenMerge = useCallback(() => {
    const others = people.filter((person) => person.id !== menuPerson?.id);
    if (others.length === 0) {
      showShortUserMessage(t('eventDetail.albumPeopleMergeEmpty'));
      return;
    }
    setMergeOpen(true);
  }, [menuPerson?.id, people, t]);

  const onCloseMerge = useCallback(() => {
    if (mergeMutation.isPending) {
      return;
    }
    setMergeOpen(false);
  }, [mergeMutation.isPending]);

  const onMergeInto = useCallback(
    (intoPersonId: string) => {
      if (mergeMutation.isPending) {
        return;
      }
      void mergeMutation.mutateAsync(intoPersonId).catch((error: unknown) => {
        if (!isAbortError(error)) {
          showShortUserMessage(t('eventDetail.albumPeopleMergeError'));
        }
      });
    },
    [mergeMutation, t],
  );

  const mergeTargets = useMemo(
    () => people.filter((person) => person.id !== menuPerson?.id),
    [menuPerson?.id, people],
  );

  return {
    isLoading: peopleQuery.isLoading,
    visiblePeople,
    hiddenPeople,
    openedPerson,
    openedPhotos: mediaQuery.data ?? [],
    openedPhotosLoading: mediaQuery.isLoading,
    onOpenPerson,
    onClosePerson,
    menuPerson,
    menuVisible: menuPerson != null && !renameOpen && !mergeOpen,
    onOpenMenu,
    onCloseMenu,
    renameOpen,
    renameDraft,
    setRenameDraft,
    onEditName,
    onCloseRename,
    onSaveName,
    saving: patchMutation.isPending,
    onToggleHidden,
    mergeOpen,
    mergeTargets,
    onOpenMerge,
    onCloseMerge,
    onMergeInto,
    merging: mergeMutation.isPending,
  };
}
