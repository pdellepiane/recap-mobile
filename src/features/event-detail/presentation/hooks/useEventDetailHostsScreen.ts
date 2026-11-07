import analytics from '@/src/core/analytics';
import { eventRepository } from '@/src/core/di/container';
import { isApiRequestError } from '@/src/core/http/ApiRequestError';
import { useAuth } from '@/src/features/auth/presentation/context/AuthContext';
import {
  eventAfterHostRemoved,
  eventHostManageRows,
  eventWithInvitedHost,
  isHostInviteEmail,
  type EventHostManageRow,
} from '@/src/features/event-detail/data/eventHosts';
import { useEventDetailRoute } from '@/src/features/event-detail/presentation/context/EventDetailRouteContext';
import { useTranslation } from '@/src/i18n';
import { useCoordinator } from '@/src/navigation/useCoordinator';
import { showSuccessToast, showUserToast } from '@/src/ui';
import { useCallback, useMemo, useState } from 'react';
import { InteractionManager } from 'react-native';

export function useEventDetailHostsScreen(eventId: string) {
  const { t } = useTranslation();
  const { goBack } = useCoordinator();
  const { session } = useAuth();
  const { event, applyEvent } = useEventDetailRoute();
  const [inviteVisible, setInviteVisible] = useState(false);
  const [inviteName, setInviteName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteSubmitting, setInviteSubmitting] = useState(false);
  const [hostToRemove, setHostToRemove] = useState<EventHostManageRow | null>(null);
  const [removing, setRemoving] = useState(false);

  const rows = useMemo(() => eventHostManageRows(event, session?.user), [event, session?.user]);
  const canSendInvite = inviteName.trim().length > 0 && isHostInviteEmail(inviteEmail);

  const onClose = useCallback(() => {
    goBack();
  }, [goBack]);

  const onOpenInvite = useCallback(() => {
    setInviteName('');
    setInviteEmail('');
    setInviteVisible(true);
    void analytics.trackEvent(analytics.events.modal_opened, {
      what: 'event_hosts_invite',
      why: 'user_edit_event',
      eventId,
    });
  }, [eventId]);

  const onCloseInvite = useCallback(() => {
    if (inviteSubmitting) {
      return;
    }
    setInviteVisible(false);
    setInviteName('');
    setInviteEmail('');
  }, [inviteSubmitting]);

  const onSendInvite = useCallback(async () => {
    if (!canSendInvite || !event) {
      return;
    }
    const name = inviteName.trim();
    const email = inviteEmail.trim();
    setInviteSubmitting(true);
    try {
      const invited = await eventRepository.inviteEventHost(eventId, { email, name });
      if (!invited) {
        showUserToast(t('eventDetail.hostsInviteFailed'), { surface: 'local' });
        return;
      }
      applyEvent(eventWithInvitedHost(event, invited.host));
      void analytics.trackEvent(analytics.events.event_host_invite_sent, {
        what: 'event_host_invite_sent',
        why: 'user_edit_event',
        eventId,
        outcome: invited.outcome,
      });
      setInviteVisible(false);
      setInviteName('');
      setInviteEmail('');
      InteractionManager.runAfterInteractions(() => {
        showSuccessToast(
          t(
            invited.outcome === 'pending'
              ? 'eventDetail.hostsInviteSent'
              : 'eventDetail.hostsInviteAdded',
          ),
          { surface: 'local' },
        );
      });
    } catch (error) {
      const message = isApiRequestError(error)
        ? error.message
        : error instanceof Error
          ? error.message.trim()
          : '';
      showUserToast(message || t('eventDetail.hostsInviteFailed'), { surface: 'local' });
    } finally {
      setInviteSubmitting(false);
    }
  }, [applyEvent, canSendInvite, event, eventId, inviteEmail, inviteName, t]);

  const onAskRemove = useCallback(
    (row: EventHostManageRow) => {
      if (row.role === 'admin') {
        return;
      }
      setHostToRemove(row);
      void analytics.trackEvent(analytics.events.modal_opened, {
        what: 'event_hosts_remove',
        why: 'user_edit_event',
        eventId,
      });
    },
    [eventId],
  );

  const onCloseRemove = useCallback(() => {
    if (removing) {
      return;
    }
    setHostToRemove(null);
  }, [removing]);

  const onConfirmRemove = useCallback(async () => {
    if (!hostToRemove || removing) {
      return;
    }
    setRemoving(true);
    const removedRole = hostToRemove.role;
    const removedId = hostToRemove.removeId;
    const removedEmail = hostToRemove.email?.trim() ?? '';
    try {
      if (removedRole === 'pending') {
        // Pending (no Recap account): DELETE …/hosts/invitations?email=
        if (!event || !removedEmail) {
          showUserToast(t('eventDetail.hostsRemoveFailed'), { surface: 'local' });
          return;
        }
        await eventRepository.cancelPendingHostInvitation(eventId, removedEmail);
        applyEvent(eventAfterHostRemoved(event, removedId, removedEmail));
        void analytics.trackEvent(analytics.events.event_host_removed, {
          what: 'event_host_invitation_cancelled',
          why: 'user_edit_event',
          eventId,
          hostId: removedId,
        });
      } else {
        // Confirmed host: DELETE …/hosts/{hostId} (hosts-row id from detail / invite).
        if (!/^\d+$/.test(removedId)) {
          showUserToast(t('eventDetail.hostsRemoveFailed'), { surface: 'local' });
          return;
        }
        const updated = await eventRepository.removeEventHost(eventId, removedId);
        if (!updated) {
          showUserToast(t('eventDetail.hostsRemoveFailed'), { surface: 'local' });
          return;
        }
        applyEvent(eventAfterHostRemoved(event ?? updated, removedId, removedEmail));
        void analytics.trackEvent(analytics.events.event_host_removed, {
          what: 'event_host_removed',
          why: 'user_edit_event',
          eventId,
          hostId: removedId,
        });
      }
      setHostToRemove(null);
      InteractionManager.runAfterInteractions(() => {
        showSuccessToast(
          t(
            removedRole === 'pending'
              ? 'eventDetail.hostsInviteCancelSuccess'
              : 'eventDetail.hostsRemoveSuccess',
          ),
          { surface: 'local' },
        );
      });
    } catch (error) {
      showUserToast(isApiRequestError(error) ? error.message : t('eventDetail.hostsRemoveFailed'), {
        surface: 'local',
      });
    } finally {
      setRemoving(false);
    }
  }, [applyEvent, event, eventId, hostToRemove, removing, t]);

  return {
    rows,
    inviteVisible,
    inviteName,
    inviteEmail,
    onChangeInviteName: setInviteName,
    onChangeInviteEmail: setInviteEmail,
    inviteSubmitting,
    canSendInvite,
    hostToRemove,
    removing,
    onClose,
    onOpenInvite,
    onCloseInvite,
    onSendInvite,
    onAskRemove,
    onCloseRemove,
    onConfirmRemove,
  };
}
