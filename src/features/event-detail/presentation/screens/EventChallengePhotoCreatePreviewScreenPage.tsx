import { EventChallengePhotoBodyView } from '../components/photo/EventChallengePhotoBodyView';
import { EventChallengeCreateFooterView } from '../components/shared/EventChallengeCreateFooterView';
import { EventChallengeFlowScrollLayout } from '../components/shared/EventChallengeFlowScrollLayout';
import { useEventChallengePhotoCreatePreviewScreen } from '../hooks/useEventChallengePhotoCreatePreviewScreen';
import { useTranslation } from '@/src/i18n';
import { colors } from '@/src/ui';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

type Props = {
  eventId?: string;
  challengeId: string;
  challengeNumber?: string;
};

export function EventChallengePhotoCreatePreviewScreenPage({ challengeId }: Props) {
  const { t } = useTranslation();
  const { challenge, isEditMode, isPublishing, canConfirm, onTitleChange, onTrash, onConfirm } =
    useEventChallengePhotoCreatePreviewScreen({ challengeId });

  if (isPublishing) {
    return (
      <View style={styles.loadingRoot}>
        <ActivityIndicator size="large" color={colors.states.active} />
      </View>
    );
  }

  if (!challenge) {
    return null;
  }

  return (
    <EventChallengeFlowScrollLayout
      modalPresentation
      onTrash={onTrash}
      footer={
        <EventChallengeCreateFooterView
          canConfirm={canConfirm}
          finishButtonTitle={
            isEditMode
              ? t('eventDetail.createPhotoUpdateChallenge')
              : t('eventDetail.createPhotoPreviewConfirm')
          }
          onConfirm={onConfirm}
        />
      }
    >
      <EventChallengePhotoBodyView
        kicker={
          isEditMode
            ? t('eventDetail.createQuizEditChallengeKicker')
            : t('eventDetail.createPhotoPreviewKicker')
        }
        title={challenge.title}
        titlePlaceholder={t('eventDetail.createPhotoEnterNew')}
        titleAccessibilityLabel={t('eventDetail.createPhotoNewPromptLabel')}
        onTitleChange={isEditMode ? onTitleChange : undefined}
      />
    </EventChallengeFlowScrollLayout>
  );
}

const styles = StyleSheet.create({
  loadingRoot: {
    flex: 1,
    backgroundColor: colors.background.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
