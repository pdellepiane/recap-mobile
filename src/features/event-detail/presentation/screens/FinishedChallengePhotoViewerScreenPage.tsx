import { useFinishedChallengePhotoViewerScreen } from '../hooks/useFinishedChallengePhotoViewerScreen';
import { images } from '@/src/assets/images';
import { useTranslation } from '@/src/i18n';
import {
  appendRemoteImageEpoch,
  AppImage,
  CloseButton,
  ScreenLoading,
  ScreenNotFoundFallback,
  colors,
  useRemoteImageCacheEpoch,
} from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type Props = {
  eventId: string;
  challengeId: string;
  mediaId: string;
  challengeNumber: number;
};

export function FinishedChallengePhotoViewerScreenPage({
  eventId,
  challengeId,
  mediaId,
  challengeNumber,
}: Props) {
  const { t } = useTranslation();
  const epoch = useRemoteImageCacheEpoch();
  const screen = useFinishedChallengePhotoViewerScreen({ eventId, challengeId, mediaId });

  if (screen.loading) {
    return <ScreenLoading />;
  }

  if (!screen.photo || !screen.result) {
    return (
      <ScreenNotFoundFallback
        title={t('challenges.finishedUnavailable')}
        onBackPress={screen.onClose}
      />
    );
  }

  const photoUri = appendRemoteImageEpoch(screen.photo.imageUrl, epoch);
  const avatarUri = screen.photo.authorAvatarUrl
    ? appendRemoteImageEpoch(screen.photo.authorAvatarUrl, epoch)
    : null;
  const heartColor =
    screen.photo.likedByMe === true ? colors.states.error : colors.neutral.primary;

  return (
    <View style={styles.root}>
      <View style={styles.stage}>
        <AppImage
          source={{ uri: photoUri }}
          style={styles.photo}
          contentFit="cover"
          cachePolicy="memory-disk"
        />
        <SafeAreaView edges={['top']} style={styles.authorBar} pointerEvents="box-none">
          <View style={styles.author} pointerEvents="none">
            {avatarUri ? (
              <AppImage source={{ uri: avatarUri }} style={styles.avatar} contentFit="cover" />
            ) : (
              <View style={[styles.avatar, styles.avatarFallback]}>
                <Text style={styles.avatarLetter}>
                  {screen.photo.authorName.charAt(0).toUpperCase()}
                </Text>
              </View>
            )}
            <Text style={styles.authorName} numberOfLines={1}>
              {screen.photo.authorName}
            </Text>
          </View>
          <CloseButton onPress={screen.onClose} accessibilityLabel={t('common.close')} />
        </SafeAreaView>
      </View>
      <SafeAreaView edges={['bottom']} style={styles.footerSafe}>
        <View style={styles.footer}>
          <View style={styles.caption}>
            <Text style={styles.reto}>
              {t('challenges.challengeNumberLabel', { n: challengeNumber })}
            </Text>
            <Text style={styles.question} numberOfLines={1}>
              {screen.result.question}
            </Text>
          </View>
          <Pressable
            onPress={screen.onToggleLike}
            accessibilityRole="button"
            accessibilityLabel={t('eventDetail.albumLikeA11y')}
            accessibilityState={{ selected: screen.photo.likedByMe === true }}
            hitSlop={8}
            style={styles.likes}
          >
            <Text style={styles.likeCount}>{screen.photo.likes}</Text>
            <Image
              key={screen.photo.likedByMe === true ? 'liked' : 'unliked'}
              source={images.common.heart}
              style={styles.heart}
              contentFit="contain"
              tintColor={heartColor}
            />
          </Pressable>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.neutral.onLime,
  },
  stage: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  authorBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    paddingTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  author: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  avatarFallback: {
    backgroundColor: colors.background.elevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarLetter: {
    color: colors.neutral.primary,
    fontFamily: fontFamilies.bold,
    fontSize: 14,
    fontWeight: '700',
  },
  authorName: {
    flex: 1,
    color: colors.neutral.primary,
    fontFamily: fontFamilies.medium,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '500',
  },
  footerSafe: {
    backgroundColor: colors.neutral.onLime,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 10,
  },
  caption: {
    flex: 1,
    minWidth: 0,
  },
  reto: {
    color: colors.accent[500],
    fontFamily: fontFamilies.bold,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '700',
    marginBottom: 2,
  },
  question: {
    color: colors.neutral.primary,
    fontFamily: fontFamilies.medium,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '500',
  },
  likes: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  likeCount: {
    color: colors.neutral.primary,
    fontFamily: fontFamilies.medium,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '500',
  },
  heart: {
    width: 28,
    height: 28,
  },
});
