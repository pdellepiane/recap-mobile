import { type EventChallenge } from '../../../data/eventChallenges';
import { EventChallengeCardBody } from './EventChallengeCardBody';
import { EventChallengeListCardSwipeActions } from './EventChallengeListCardSwipeActions';
import { useEventChallengeListCard } from './useEventChallengeListCard';
import { images } from '@/src/assets/images';
import { useTranslation } from '@/src/i18n';
import { colors, radii } from '@/src/ui';
import { memo, useCallback } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { RectButton, Swipeable } from 'react-native-gesture-handler';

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
  /** Finished events: completed rows still open the results summary. */
  pressWhenCompleted?: boolean;
};

export const EventChallengeListCard = memo(function EventChallengeListCard({
  challenge,
  listPosition,
  completedByChallengeId,
  onChallengePress,
  onEditPress,
  onDeletePress,
  canSwipeToManage = false,
  pressWhenCompleted = false,
}: Props) {
  const { t } = useTranslation();
  const {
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
  } = useEventChallengeListCard({
    challenge,
    listPosition,
    completedByChallengeId,
    onChallengePress,
    onEditPress,
    onDeletePress,
    canSwipeToManage,
    pressWhenCompleted,
  });

  const renderRightActions = useCallback(
    () =>
      canSwipe ? (
        <View style={styles.swipeActionsRow}>
          <EventChallengeListCardSwipeActions
            side="right"
            onPress={handleEdit}
            icon={images.common.edit}
            label={t('eventDetail.challengeSwipeEdit')}
            a11yLabel={t('eventDetail.challengeSwipeEditA11y')}
            style={styles.actionEdit}
          />
        </View>
      ) : null,
    [canSwipe, handleEdit, t],
  );

  const renderLeftActions = useCallback(
    () =>
      canSwipe ? (
        <View style={styles.swipeActionsRow}>
          <EventChallengeListCardSwipeActions
            side="left"
            onPress={handleDeleteClick}
            icon={images.common.remove}
            label={t('eventDetail.challengeSwipeDelete')}
            a11yLabel={t('eventDetail.challengeSwipeDeleteA11y')}
            style={styles.actionDelete}
          />
        </View>
      ) : null,
    [canSwipe, handleDeleteClick, t],
  );

  const canPress = !isCompleted || pressWhenCompleted || canSwipe;

  const card = (
    <RectButton
      onPress={onPress}
      enabled={canPress}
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

      {!isCompleted || pressWhenCompleted ? (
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
        renderLeftActions={renderLeftActions}
        overshootRight={false}
        overshootLeft={false}
        friction={1}
        rightThreshold={40}
        leftThreshold={40}
        enableTrackpadTwoFingerGesture
        onSwipeableOpen={() => setIsSwipeOpen(true)}
        onSwipeableClose={() => setIsSwipeOpen(false)}
        onSwipeableRightOpen={handleEdit}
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
    minHeight: 100,
  },
  cardWithDecor: {
    position: 'relative',
    overflow: 'hidden',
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
  rowChevron: {
    width: 22,
    height: 22,
    zIndex: 1,
  },
  swipeActionsRow: {
    flex: 1,
    flexDirection: 'row',
  },
  actionEdit: {
    backgroundColor: colors.states.warning,
  },
  actionDelete: {
    backgroundColor: colors.states.error,
    borderTopLeftRadius: radii.card,
    borderBottomLeftRadius: radii.card,
  },
});
