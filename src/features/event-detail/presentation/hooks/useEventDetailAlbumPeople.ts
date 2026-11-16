import {
  ALBUM_PERSON_NAME_MAX,
  type AlbumPerson,
} from '../../data/eventAlbumPeople';
import { eventRepository } from '@/src/core/di/container';
import { isAbortError } from '@/src/core/http/isAbortError';
import type { AlbumPhoto } from '@/src/features/event-detail/data/eventAlbum';
import { useTranslation } from '@/src/i18n';
import { showShortUserMessage, showSuccessToastAfterNavigation } from '@/src/ui';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useMemo, useState } from 'react';
import { Keyboard } from 'react-native';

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
  const [assignPhotoId, setAssignPhotoId] = useState<string | null>(null);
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

  const patchMutation = useMutation({
    mutationFn: (body: { personId: string; name?: string; is_hidden?: boolean }) =>
      eventRepository.patchEventPerson(eventId, body.personId, {
        ...(body.name !== undefined ? { name: body.name } : {}),
        ...(body.is_hidden !== undefined ? { is_hidden: body.is_hidden } : {}),
      }),
    onSuccess: async (updated, variables) => {
      if (!updated) {
        return;
      }
      const next: AlbumPerson = {
        ...updated,
        ...(variables.name !== undefined ? { name: variables.name } : {}),
        ...(variables.is_hidden !== undefined ? { isHidden: variables.is_hidden } : {}),
      };
      setRenameOpen(false);
      setMenuPerson(null);
      if (openedPerson?.id === next.id) {
        setOpenedPerson(next);
      }
      queryClient.setQueryData<AlbumPerson[]>(peopleQueryKey(eventId), (current) =>
        (current ?? []).map((person) => (person.id === next.id ? next : person)),
      );
    },
  });

  const mergeMutation = useMutation({
    mutationFn: (input: { intoPersonId: string; photoId: string }) => {
      if (!openedPerson) {
        return Promise.resolve(null);
      }
      return eventRepository.mergeEventPerson(
        eventId,
        openedPerson.id,
        input.intoPersonId,
        input.photoId,
      );
    },
    onSuccess: (updated, input) => {
      if (!updated || !openedPerson) {
        return;
      }
      const sourceId = openedPerson.id;
      queryClient.setQueryData<AlbumPhoto[]>(
        ['event', eventId, 'people', sourceId, 'media'],
        (current) => (current ?? []).filter((photo) => photo.id !== input.photoId),
      );
      setOpenedPerson((current) =>
        current && current.id === sourceId
          ? { ...current, photosCount: Math.max(0, current.photosCount - 1) }
          : current,
      );
      queryClient.setQueryData<AlbumPerson[]>(peopleQueryKey(eventId), (current) =>
        (current ?? []).map((person) => {
          if (person.id === sourceId) {
            return { ...person, photosCount: Math.max(0, person.photosCount - 1) };
          }
          if (person.id === input.intoPersonId) {
            return { ...person, photosCount: person.photosCount + 1 };
          }
          return person;
        }),
      );
      setMergeOpen(false);
      setAssignPhotoId(null);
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
    const personId = menuPerson.id;
    const name = renameDraft.trim().slice(0, ALBUM_PERSON_NAME_MAX);
    Keyboard.dismiss();
    setRenameOpen(false);
    setMenuPerson(null);
    void patchMutation.mutateAsync({ personId, name }).then(
      (updated) => {
        if (!updated) {
          showShortUserMessage(t('eventDetail.albumPeopleSaveError'));
          return;
        }
        showSuccessToastAfterNavigation(t('eventDetail.albumPeopleSaveSuccess'));
      },
      (error: unknown) => {
        if (!isAbortError(error)) {
          showShortUserMessage(t('eventDetail.albumPeopleSaveError'));
        }
      },
    );
  }, [menuPerson, patchMutation, renameDraft, t]);

  const onToggleHidden = useCallback(() => {
    if (!menuPerson || patchMutation.isPending) {
      return;
    }
    const personId = menuPerson.id;
    const isHidden = !menuPerson.isHidden;
    setMenuPerson(null);
    void patchMutation.mutateAsync({ personId, is_hidden: isHidden }).then(
      (updated) => {
        if (!updated) {
          showShortUserMessage(t('eventDetail.albumPeopleHideError'));
          return;
        }
        showSuccessToastAfterNavigation(
          t(isHidden ? 'eventDetail.albumPeopleHiddenSuccess' : 'eventDetail.albumPeopleShownSuccess'),
        );
      },
      (error: unknown) => {
        if (!isAbortError(error)) {
          showShortUserMessage(t('eventDetail.albumPeopleHideError'));
        }
      },
    );
  }, [menuPerson, patchMutation, t]);

  const onOpenMerge = useCallback(
    (photoId: string) => {
      const others = people.filter((person) => person.id !== openedPerson?.id);
      if (others.length === 0) {
        showShortUserMessage(t('eventDetail.albumPeopleMergeEmpty'));
        return;
      }
      setAssignPhotoId(photoId);
      setMergeOpen(true);
    },
    [openedPerson?.id, people, t],
  );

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
      if (!assignPhotoId) {
        return;
      }
      const photoId = assignPhotoId;
      setMergeOpen(false);
      void mergeMutation.mutateAsync({ intoPersonId, photoId }).then(
        (updated) => {
          if (!updated) {
            showShortUserMessage(t('eventDetail.albumPeopleMergeError'));
            return;
          }
          showSuccessToastAfterNavigation(t('eventDetail.albumPeopleMergeSuccess'));
        },
        (error: unknown) => {
          if (!isAbortError(error)) {
            showShortUserMessage(t('eventDetail.albumPeopleMergeError'));
          }
        },
      );
    },
    [assignPhotoId, mergeMutation, t],
  );

  const mergeTargets = useMemo(
    () => people.filter((person) => person.id !== openedPerson?.id),
    [openedPerson?.id, people],
  );

  return {
    isLoading: peopleQuery.isLoading,
    people,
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
