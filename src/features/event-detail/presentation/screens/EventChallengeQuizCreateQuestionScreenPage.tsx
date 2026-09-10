import { LocalToastOverlay } from '../components/LocalToastOverlay';
import { EventChallengeQuizCreateQuestionView } from '../components/quiz/EventChallengeQuizCreateQuestionView';
import { useEventChallengeQuizCreateQuestionScreen } from '../hooks/useEventChallengeQuizCreateQuestionScreen';
import { useTranslation } from '@/src/i18n';
import { colors } from '@/src/ui';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

type Props = {
  eventId: string;
  questionId: string;
  remoteChallengeId?: string;
};

export function EventChallengeQuizCreateQuestionScreenPage({
  eventId: _eventId,
  questionId,
  remoteChallengeId,
}: Props) {
  const { t } = useTranslation();
  const {
    question,
    editingOption,
    onCloseModal,
    onAnswerPress,
    onTrash,
    onFinish,
    onSaveAnswerEdit,
    onQuestionChange,
    onAllowFreeTextChange,
    modalInitialCorrect,
    canFinish,
    isEditMode,
    editHydrating,
    isSubmitting,
  } = useEventChallengeQuizCreateQuestionScreen({ questionId, remoteChallengeId });

  if (editHydrating || isSubmitting) {
    return (
      <View style={styles.loadingRoot}>
        <ActivityIndicator size="large" color={colors.states.active} />
        <LocalToastOverlay />
      </View>
    );
  }

  if (!question) {
    return null;
  }

  const slotLabels = [
    t('eventDetail.createQuizAnswerPlaceholderRequired'),
    t('eventDetail.createQuizAnswerPlaceholderRequired'),
    t('eventDetail.createQuizAnswerPlaceholderOptional'),
    t('eventDetail.createQuizAnswerPlaceholderOptional'),
  ];

  return (
    <View style={styles.root}>
      <EventChallengeQuizCreateQuestionView
        kicker={
          isEditMode
            ? t('eventDetail.createQuizEditChallengeKicker')
            : t('eventDetail.createQuizNewChallengeKicker')
        }
        question={question.text}
        questionPlaceholder={t('eventDetail.createQuizQuestionPlaceholder')}
        questionAccessibilityLabel={t('eventDetail.createQuizQuestionLabel')}
        onQuestionChange={onQuestionChange}
        allowFreeText={question.allowFreeText}
        answerOptions={question.answerOptions}
        correctOptionId={question.correctOptionId}
        slotLabels={slotLabels}
        canFinish={canFinish}
        finishButtonTitle={
          isEditMode
            ? t('eventDetail.createQuizUpdateChallenge')
            : t('eventDetail.createQuizFinishChallenge')
        }
        editingOption={editingOption}
        modalInitialCorrect={modalInitialCorrect}
        onAllowFreeTextChange={onAllowFreeTextChange}
        onAnswerPress={onAnswerPress}
        onTrash={onTrash}
        onFinish={onFinish}
        onCloseModal={onCloseModal}
        onSaveAnswerEdit={onSaveAnswerEdit}
      />
      <LocalToastOverlay />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  loadingRoot: {
    flex: 1,
    backgroundColor: colors.background.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
