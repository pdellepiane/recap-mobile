import { EventDetailAlbumFaceSearchUploadSheet } from './EventDetailAlbumFaceSearchUploadSheet';
import { FloatingAlbumFaceSearchFab } from './FloatingAlbumFaceSearchFab';
import { useEventDetailAlbumFaceSearchOverlay } from './EventDetailAlbumFaceSearchContext';
import { memo } from 'react';

/**
 * Fixed-position album face-search FAB + upload sheet.
 * State is registered by {@link useEventDetailAlbumTab} when the album tab mounts.
 */
export const EventDetailAlbumFaceSearchOverlays = memo(function EventDetailAlbumFaceSearchOverlays() {
  const overlay = useEventDetailAlbumFaceSearchOverlay();

  if (!overlay) {
    return null;
  }

  return (
    <>
      {overlay.isFabVisible ? (
        <FloatingAlbumFaceSearchFab
          onPress={overlay.onFabPress}
          respectBottomSafeArea={false}
          bottomOffset={0}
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
