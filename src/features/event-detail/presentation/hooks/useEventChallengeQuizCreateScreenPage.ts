import { useQuizCreateDraft } from '../context/QuizCreateDraftContext';
import { resolveEditRemoteChallengeId } from '../utils/quizCreateRouteParams';
import { questionHasValidAnswers } from './useEventChallengeQuizCreateScreen';
import { useTranslation } from '@/src/i18n';
import { useCoordinator } from '@/src/navigation/useCoordinator';
import { showShortUserMessage } from '@/src/ui';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useRef } from 'react';
import type { TextInput } from 'react-native';
import { Alert, InteractionManager } from 'react-native';

type Params = {
  eventId: string;
};

export function useEventChallengeQuizCreateScreenPage({ eventId }: Params) {
  const { t } = useTranslation();
  const { goToEventChallengeQuizCreateQuestion, goToEventChallengeQuizEdit } = useCoordinator();
  const inputRef = useRef<TextInput>(null);
  const quizDraft = useQuizCreateDraft();

  const {
    composerOpen,
    draft,
    listedQuestions,
    canContinue,
    submit,
    isEditMode,
    commitDraftQuestion,
  } = quizDraft;

  const onPressChallenge = useCallback(
    (questionId: string) => {
      const remoteId = resolveEditRemoteChallengeId({ questionId });
      if (remoteId) {
        goToEventChallengeQuizEdit(eventId, remoteId);
        return;
      }

      const question = listedQuestions.find((q) => q.id === questionId);
      if (!question) {
        return;
      }

      if (!questionHasValidAnswers(question)) {
        goToEventChallengeQuizCreateQuestion(eventId, questionId);
        return;
      }

      const openEditor = () => {
        goToEventChallengeQuizCreateQuestion(eventId, questionId);
      };

      const finishChallenge = () => {
        if (!canContinue) {
          showShortUserMessage(t('eventDetail.createQuizCreateInvalid'));
          return;
        }
        void submit();
      };

      if (isEditMode) {
        openEditor();
        return;
      }

      const buttons: {
        text: string;
        style?: 'cancel' | 'default' | 'destructive';
        onPress?: () => void;
      }[] = [
        { text: t('common.close'), style: 'cancel' },
        { text: t('eventDetail.createQuizEditOptions'), onPress: openEditor },
      ];
      if (canContinue) {
        buttons.push({
          text: t('eventDetail.createQuizFinishChallenge'),
          onPress: finishChallenge,
        });
      }

      Alert.alert(
        t('eventDetail.createQuizAddedPressTitle'),
        t('eventDetail.createQuizAddedPressMessage'),
        buttons,
      );
    },
    [
      listedQuestions,
      canContinue,
      eventId,
      goToEventChallengeQuizCreateQuestion,
      goToEventChallengeQuizEdit,
      isEditMode,
      submit,
      t,
    ],
  );

  useFocusEffect(
    useCallback(() => {
      if (!composerOpen) {
        return undefined;
      }
      const task = InteractionManager.runAfterInteractions(() => {
        inputRef.current?.focus();
      });
      return () => task.cancel();
    }, [composerOpen]),
  );

  const canCommitDraft = draft.trim().length > 0;

  const onCommitDraft = useCallback(() => {
    const questionId = commitDraftQuestion();
    if (!questionId || isEditMode) {
      return;
    }
    goToEventChallengeQuizCreateQuestion(eventId, questionId);
  }, [commitDraftQuestion, eventId, goToEventChallengeQuizCreateQuestion, isEditMode]);

  return {
    inputRef,
    onPressChallenge,
    canCommitDraft,
    onCommitDraft,
    ...quizDraft,
  };
}
