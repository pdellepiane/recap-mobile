import type { AlbumPhoto } from '../../../data/eventAlbum';
import { EventDetailAlbumTile } from './EventDetailAlbumTile';
import type { EventDetailAlbumTileHandlers } from './EventDetailAlbumTileHandlers';
import { eventDetailAlbumGridStyles } from './eventDetailAlbumGridStyles';
import { memo } from 'react';
import { View } from 'react-native';

type Props = EventDetailAlbumTileHandlers & {
  photos: [AlbumPhoto, AlbumPhoto];
  colW: number;
  marginBottom: number;
};

export const EventDetailAlbumPairBlock = memo(function EventDetailAlbumPairBlock({
  photos,
  colW,
  marginBottom,
  onAlbumPhotoLike,
  onAlbumPhotoPress,
}: Props) {
  return (
    <View style={[eventDetailAlbumGridStyles.masonryRow, { marginBottom }]}>
      {photos.map((photo) => (
        <EventDetailAlbumTile
          key={photo.id}
          photo={photo}
          width={colW}
          marginBottom={0}
          onAlbumPhotoLike={onAlbumPhotoLike}
          onAlbumPhotoPress={onAlbumPhotoPress}
        />
      ))}
    </View>
  );
});
