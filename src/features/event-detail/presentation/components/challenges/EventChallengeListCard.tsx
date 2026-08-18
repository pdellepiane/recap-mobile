import { EventChallengeKind, type EventChallenge } from '../../../data/eventChallenges';
import { EventChallengeCardBody } from './EventChallengeCardBody';
import { EventChallengeListCardSwipeActions } from './EventChallengeListCardSwipeActions';
import { images } from '@/src/assets/images';
import { useTranslation } from '@/src/i18n';
import { colors, radii } from '@/src/ui';
import { memo, useCallback, useMemo, useRef, useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { RectButton, Swipeable } from 'react-native-gesture-handler';

function accessibilitySummary(challenge: EventChallenge) {
  const q = challenge.question?.trim();
  return q ? q : challenge.title;
}

type Props = {
  challenge: EventChallenge;
  /** 1-based position in the challenges list (display label). */
  listPosition: number;
  /** challengeId → points; persists across navigations (see `eventChallengesCompletionStore`). */
  completedByChallengeId: Record<string, number>;
  onChallengePress?: (challenge: EventChallenge) => void;
  onEditPress?: (challenge: EventChallenge) => void;
  onDeletePress?: (challenge: EventChallenge) => void;
  /** Host-only: swipe left reveals edit/delete. Guests never get swipe. */
  canSwipeToManage?: boolean;
};

export const EventChallengeListCard = memo(function EventChallengeListCard({
  challenge,
  listPosition,
  completedByChallengeId,
  onChallengePress,
  onEditPress,
  onDeletePress,
  canSwipeToManage = false,
}: Props) {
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
    if (!isCompleted) {
      onChallengePress?.(challenge);
    }
  }, [challenge, isCompleted, isSwipeOpen, onChallengePress]);

  const handleEdit = useCallback(() => {
    swipeableRef.current?.close();
    onEditPress?.(challenge);
  }, [challenge, onEditPress]);

  const handleDelete = useCallback(() => {
    swipeableRef.current?.close();
    onDeletePress?.(challenge);
  }, [challenge, onDeletePress]);

  const renderRightActions = useCallback(
    () =>
      canSwipe ? (
        <EventChallengeListCardSwipeActions onEditPress={handleEdit} onDeletePress={handleDelete} />
      ) : null,
    [canSwipe, handleDelete, handleEdit],
  );

  const card = (
    <RectButton
      onPress={onPress}
      enabled={!isCompleted || canSwipe}
      style={[
        styles.card,
        !isCompleted && styles.cardWithDecor,
        isCompleted && styles.cardCompleted,
      ]}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
    >
      {!isCompleted ? (
        <Image
          source={
            isQuiz
              ? images.eventDetail.challenges.quizCorner
              : images.eventDetail.challenges.photoCorner
          }
          style={styles.cornerDecor}
          resizeMode="contain"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        />
      ) : null}

      <EventChallengeCardBody
        challenge={challenge}
        listPosition={listPosition}
        isQuiz={isQuiz}
        isCompleted={isCompleted}
        pointsShown={pointsShown}
        zeroPoints={zeroPoints}
      />

      {!isCompleted ? (
        <Image
          source={images.common.caretRight}
          style={styles.rowChevron}
          resizeMode="contain"
          accessibilityElementsHidden
        />
      ) : null}
    </RectButton>
  );

  if (!canSwipe) {
    return <View style={styles.rowWrap}>{card}</View>;
  }

  return (
    <View style={styles.rowWrap}>
      <Swipeable
        ref={swipeableRef}
        renderRightActions={renderRightActions}
        overshootRight={false}
        friction={1}
        rightThreshold={40}
        enableTrackpadTwoFingerGesture
        onSwipeableOpen={() => setIsSwipeOpen(true)}
        onSwipeableClose={() => setIsSwipeOpen(false)}
      >
        {card}
      </Swipeable>
    </View>
  );
});

const styles = StyleSheet.create({
  rowWrap: {
    marginBottom: 12,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.tertiary,
    borderRadius: radii.card,
    paddingVertical: 14,
    paddingLeft: 14,
    paddingRight: 14,
    gap: 12,
  },
  /** Incomplete rows: corner art is absolutely positioned; clip to card and keep min height. */
  cardWithDecor: {
    position: 'relative',
    overflow: 'hidden',
    minHeight: 100,
  },
  cardCompleted: {
    backgroundColor: colors.background.tertiary,
  },
  cornerDecor: {
    position: 'absolute',
    left: -10,
    bottom: -12,
    width: 96,
    height: 96,
    zIndex: 0,
  },
  /** Right side, vertically centered (row `alignItems: 'center'`). */
  rowChevron: {
    width: 22,
    height: 22,
    zIndex: 1,
  },
});
