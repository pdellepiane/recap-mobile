import { useEventDetailAlbumFaceSearchOverlay } from './EventDetailAlbumFaceSearchContext';
import { EventDetailAlbumFaceSearchUploadSheet } from './EventDetailAlbumFaceSearchUploadSheet';
import { FloatingAlbumFaceSearchFab } from './FloatingAlbumFaceSearchFab';
import { memo } from 'react';

type Props = {
  /** Extra lift so this FAB sits above {@link FloatingCameraFab}. */
  bottomOffset?: number;
};

/**
 * Fixed-position album face-search FAB + upload sheet.
 * State is registered by {@link useEventDetailAlbumTab} when the album tab mounts.
 */
export const EventDetailAlbumFaceSearchOverlays = memo(function EventDetailAlbumFaceSearchOverlays({
  bottomOffset = 0,
}: Props) {
  const overlay = useEventDetailAlbumFaceSearchOverlay();

  if (!overlay) {
    return null;
  }

  return (
    <>
      {overlay.isFabVisible ? (
        <FloatingAlbumFaceSearchFab
          onPress={overlay.onFabPress}
          respectBottomSafeArea
          bottomOffset={bottomOffset}
        />
      ) : null}
      <EventDetailAlbumFaceSearchUploadSheet
        visible={overlay.isUploadSheetOpen}
        onClose={overlay.onUploadSheetClose}
        onGoToProfile={overlay.onGoToProfile}
      />
    </>
  );
});
