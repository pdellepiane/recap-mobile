import type {
  RecapTopPhotoBeat,
  RecapTopPhotoLeading,
} from '../../hooks/useRecapTopPhotosCarousel';
import { useTranslation } from '@/src/i18n';
import { colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { type AnimatedStyle } from 'react-native-reanimated';

type Props = {
  leading: RecapTopPhotoLeading;
  incoming: RecapTopPhotoBeat;
  likesCardStyle: AnimatedStyle;
  incomingLikesCountStyle: AnimatedStyle;
  outgoingLikesCountStyle: AnimatedStyle;
};

/** Likes card under the favorite photo. The count rolls when the still changes. */
export function EventRecapTopPhotosLikesCard({
  leading,
  incoming,
  likesCardStyle,
  incomingLikesCountStyle,
  outgoingLikesCountStyle,
}: Props) {
  const { t } = useTranslation();
  const outgoing = leading.kind === 'photo' ? leading.beat : null;

  return (
    <Animated.View
      style={[styles.likesCard, likesCardStyle]}
      accessibilityRole="text"
      accessibilityLabel={`${t('recap.mostLiked')}. ${t('recap.likesCount', { count: incoming.photo.likes })}`}
    >
      <View style={styles.likesIconWrap}>
        <Ionicons name="heart-outline" size={26} color={colors.brand[600]} />
      </View>
      <View style={styles.likesCopy}>
        <Text style={styles.likesKicker}>{t('recap.mostLiked')}</Text>
        <View style={styles.likesValueClip}>
          {outgoing ? (
            <Animated.Text
              style={[styles.likesValue, styles.likesValueOutgoing, outgoingLikesCountStyle]}
            >
              {t('recap.likesCount', { count: outgoing.photo.likes })}
            </Animated.Text>
          ) : null}
          <Animated.Text style={[styles.likesValue, incomingLikesCountStyle]}>
            {t('recap.likesCount', { count: incoming.photo.likes })}
          </Animated.Text>
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  likesCard: {
    position: 'absolute',
    left: 18,
    bottom: '12%',
    zIndex: 5,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 8,
    paddingRight: 22,
    borderRadius: 24,
    backgroundColor: colors.neutral.primary,
    shadowColor: colors.neutral.onLime,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  likesIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.brand[200],
  },
  likesCopy: {
    justifyContent: 'center',
  },
  likesValueClip: {
    height: 24,
    overflow: 'hidden',
  },
  likesValueOutgoing: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
  },
  likesKicker: {
    color: colors.typography.subColor,
    fontFamily: fontFamilies.medium,
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 18,
  },
  likesValue: {
    color: colors.neutral.onLime,
    fontFamily: fontFamilies.bold,
    fontSize: 20,
    fontWeight: '700',
    lineHeight: 24,
    letterSpacing: -0.4,
    backfaceVisibility: 'hidden',
  },
});
