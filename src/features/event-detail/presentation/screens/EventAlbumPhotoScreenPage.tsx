import { EventAlbumPhotoActions } from '../components/EventAlbumPhotoActions';
import { EventAlbumPhotoAuthor } from '../components/EventAlbumPhotoAuthor';
import { EventAlbumPhotoDeleteSheet } from '../components/EventAlbumPhotoDeleteSheet';
import { EventAlbumPhotoImage } from '../components/EventAlbumPhotoImage';
import { EventMediaVideo } from '../components/EventMediaVideo';
import { LocalToastOverlay } from '../components/LocalToastOverlay';
import { useEventAlbumPhotoScreen } from '../hooks/useEventAlbumPhotoScreen';
import { CloseButton, ScreenLoading, ScreenNotFoundFallback, colors } from '@/src/ui';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type Props = {
  eventId: string;
  mediaId: string;
};

export function EventAlbumPhotoScreenPage({ eventId, mediaId }: Props) {
  const {
    photo,
    isLoading,
    goBack,
    onLikePress,
    onDownloadPress,
    onRemovePress,
    closeRemoveConfirm,
    confirmRemovePhoto,
    isRemoveConfirmOpen,
    isRemoving,
    t,
    photoUri,
    authorAvatarUri,
    liked,
    canLike,
    canRemove,
    isVideo,
    videoUri,
    videoPosterUri,
    imageZoomStyle,
    imageGesture,
    onImageLayout,
  } = useEventAlbumPhotoScreen({
    eventId,
    mediaId,
  });

  if (isLoading) {
    return <ScreenLoading />;
  }

  if (!photo || !photoUri) {
    return (
      <ScreenNotFoundFallback title={t('eventDetail.albumPhotoNotFound')} onBackPress={goBack} />
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <CloseButton onPress={goBack} accessibilityLabel={t('common.close')} />
      </View>

      {isVideo && videoUri ? (
        <View
          style={styles.video}
          accessible
          accessibilityLabel={t('eventDetail.videoA11y', { author: photo.authorShort })}
        >
          <EventMediaVideo
            uri={videoUri}
            posterUri={videoPosterUri}
            playing
            nativeControls
            showLoadingIndicator
            contentFit="contain"
          />
        </View>
      ) : (
        <EventAlbumPhotoImage
          uri={photoUri}
          accessibilityLabel={t('eventDetail.photoA11y', { author: photo.authorShort })}
          gesture={imageGesture}
          animatedStyle={imageZoomStyle}
          onLayout={onImageLayout}
        />
      )}

      <View style={styles.footer}>
        <EventAlbumPhotoAuthor authorName={photo.authorShort} avatarUri={authorAvatarUri} />

        <EventAlbumPhotoActions
          liked={liked}
          canLike={canLike}
          likes={photo.likes}
          canRemove={canRemove}
          onDownloadPress={onDownloadPress}
          onLikePress={onLikePress}
          onRemovePress={onRemovePress}
          downloadA11y={t('eventDetail.albumPhotoDownloadA11y')}
          likeA11y={t('eventDetail.albumLikeA11y')}
          removeA11y={t('eventDetail.albumPhotoRemoveA11y')}
        />
      </View>

      <LocalToastOverlay />

      {canRemove || isRemoveConfirmOpen ? (
        <EventAlbumPhotoDeleteSheet
          visible={isRemoveConfirmOpen}
          isDeleting={isRemoving}
          onClose={closeRemoveConfirm}
          onConfirm={confirmRemovePhoto}
        />
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  video: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    alignItems: 'flex-start',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
});
