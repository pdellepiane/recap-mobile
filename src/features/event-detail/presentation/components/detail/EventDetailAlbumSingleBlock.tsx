import type { AlbumPhoto } from '../../../data/eventAlbum';
import { EventDetailAlbumTile } from './EventDetailAlbumTile';
import type { EventDetailAlbumTileHandlers } from './EventDetailAlbumTileHandlers';
import { memo } from 'react';

type Props = EventDetailAlbumTileHandlers & {
  photo: AlbumPhoto;
  contentW: number;
  marginBottom: number;
};

export const EventDetailAlbumSingleBlock = memo(function EventDetailAlbumSingleBlock({
  photo,
  contentW,
  marginBottom,
  onAlbumPhotoLike,
  onAlbumPhotoPress,
}: Props) {
  return (
    <EventDetailAlbumTile
      photo={photo}
      width={contentW}
      marginBottom={marginBottom}
      onAlbumPhotoLike={onAlbumPhotoLike}
      onAlbumPhotoPress={onAlbumPhotoPress}
    />
  );
});
