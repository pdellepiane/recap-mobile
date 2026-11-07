import { EventChallengeKind, type EventChallenge } from '../../../data/eventChallenges';
import { useTranslation } from '@/src/i18n';
import { useCallback, useMemo, useRef, useState } from 'react';
import { Swipeable } from 'react-native-gesture-handler';

function accessibilitySummary(challenge: EventChallenge) {
  const q = challenge.question?.trim();
  return q ? q : challenge.title;
}

type Params = {
  challenge: EventChallenge;
  listPosition: number;
  completedByChallengeId: Record<string, number>;
  onChallengePress?: (challenge: EventChallenge) => void;
  onEditPress?: (challenge: EventChallenge) => void;
  onDeletePress?: (challenge: EventChallenge) => void;
  canSwipeToManage?: boolean;
  /** Finished events: completed rows still open the results summary. */
  pressWhenCompleted?: boolean;
};

export function useEventChallengeListCard({
  challenge,
  listPosition,
  completedByChallengeId,
  onChallengePress,
  onEditPress,
  onDeletePress,
  canSwipeToManage = false,
  pressWhenCompleted = false,
}: Params) {
  const { t } = useTranslation();
  const swipeableRef = useRef<Swipeable>(null);
  const [isSwipeOpen, setIsSwipeOpen] = useState(false);

  const isQuiz = useMemo(() => challenge.kind === EventChallengeKind.Quiz, [challenge.kind]);

  const isCompleted = useMemo(
    () => Object.prototype.hasOwnProperty.call(completedByChallengeId, challenge.id),
    [challenge.id, completedByChallengeId],
  );

  const pointsShown = useMemo(
    () => (isCompleted ? (completedByChallengeId[challenge.id] ?? 0) : 0),
    [challenge.id, completedByChallengeId, isCompleted],
  );

  const zeroPoints = useMemo(() => isCompleted && pointsShown === 0, [isCompleted, pointsShown]);

  const accessibilityLabel = useMemo(() => {
    const summary = accessibilitySummary(challenge);
    if (isCompleted) {
      return t('challenges.completedWithSummary', { summary });
    }
    return t('challenges.challengeA11yLine', { n: listPosition, summary });
  }, [challenge, isCompleted, listPosition, t]);

  const canSwipe = canSwipeToManage && Boolean(onEditPress && onDeletePress);

  const onPress = useCallback(() => {
    if (isSwipeOpen) {
      swipeableRef.current?.close();
      return;
    }
    if (isCompleted && !pressWhenCompleted) {
      return;
    }
    onChallengePress?.(challenge);
  }, [challenge, isCompleted, isSwipeOpen, onChallengePress, pressWhenCompleted]);

  const handleEdit = useCallback(() => {
    swipeableRef.current?.close();
    onEditPress?.(challenge);
  }, [challenge, onEditPress]);

  const handleDeleteClick = useCallback(() => {
    swipeableRef.current?.close();
    onDeletePress?.(challenge);
  }, [challenge, onDeletePress]);

  return {
    swipeableRef,
    setIsSwipeOpen,
    isQuiz,
    isCompleted,
    pointsShown,
    zeroPoints,
    accessibilityLabel,
    canSwipe,
    onPress,
    handleEdit,
    handleDeleteClick,
  };
}
