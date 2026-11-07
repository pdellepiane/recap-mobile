import { LocalToastOverlay } from '../components/LocalToastOverlay';
import { EventDetailHostsInviteDialog } from '../components/detail/EventDetailHostsInviteDialog';
import { EventDetailHostsRemoveDialog } from '../components/detail/EventDetailHostsRemoveDialog';
import { EventDetailHostsRow } from '../components/detail/EventDetailHostsRow';
import { useEventDetailHostsScreen } from '../hooks/useEventDetailHostsScreen';
import { useTranslation } from '@/src/i18n';
import { Button, CloseButton, colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type Props = {
  eventId: string;
};

export function EventDetailHostsScreenPage({ eventId }: Props) {
  const { t } = useTranslation();
  const screen = useEventDetailHostsScreen(eventId);

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <CloseButton
        onPress={screen.onClose}
        style={styles.close}
        accessibilityLabel={t('common.close')}
      />
      <Text style={styles.title}>{t('eventDetail.hostsManageTitle')}</Text>
      <ScrollView style={styles.list} contentContainerStyle={styles.listContent}>
        {screen.rows.map((row, index) => (
          <View key={row.id} style={index > 0 ? styles.rowSpacing : undefined}>
            <EventDetailHostsRow
              row={row}
              colorIndex={index}
              onRemove={row.role === 'admin' ? undefined : screen.onAskRemove}
            />
          </View>
        ))}
      </ScrollView>
      <Button
        title={t('eventDetail.hostsInviteCta')}
        onPress={screen.onOpenInvite}
        style={styles.invite}
        textStyle={styles.inviteText}
      />
      <EventDetailHostsInviteDialog
        visible={screen.inviteVisible}
        name={screen.inviteName}
        email={screen.inviteEmail}
        onChangeName={screen.onChangeInviteName}
        onChangeEmail={screen.onChangeInviteEmail}
        canSend={screen.canSendInvite}
        submitting={screen.inviteSubmitting}
        onSend={() => {
          void screen.onSendInvite();
        }}
        onClose={screen.onCloseInvite}
      />
      <EventDetailHostsRemoveDialog
        visible={screen.hostToRemove != null}
        name={screen.hostToRemove?.name ?? ''}
        submitting={screen.removing}
        onConfirm={() => {
          void screen.onConfirmRemove();
        }}
        onClose={screen.onCloseRemove}
      />
      {!screen.inviteVisible && screen.hostToRemove == null ? <LocalToastOverlay /> : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background.primary,
    paddingHorizontal: 18,
  },
  close: {
    marginTop: 8,
  },
  title: {
    color: colors.neutral.lightest,
    fontFamily: fontFamilies.signikaRegular,
    fontSize: 28,
    lineHeight: 36,
    fontWeight: '400',
    marginTop: 12,
    marginBottom: 24,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingBottom: 24,
  },
  rowSpacing: {
    marginTop: 22,
  },
  invite: {
    backgroundColor: colors.transparent.white,
    borderWidth: 1,
    borderColor: colors.accent[500],
  },
  inviteText: {
    color: colors.accent[500],
  },
});
