import type { AlbumPhoto } from '../../../data/eventAlbum';
import type { HeroStackLayout } from '../../../data/eventAlbumLayout';
import { EventDetailAlbumTile } from './EventDetailAlbumTile';
import type { EventDetailAlbumTileHandlers } from './EventDetailAlbumTileHandlers';
import { eventDetailAlbumGridStyles } from './eventDetailAlbumGridStyles';
import { memo } from 'react';
import { View } from 'react-native';

type Props = EventDetailAlbumTileHandlers & {
  photos: [AlbumPhoto, AlbumPhoto, AlbumPhoto];
  mirrored: boolean;
  colW: number;
  heroStackLayout: HeroStackLayout;
  marginBottom: number;
};

export const EventDetailAlbumHeroBlock = memo(function EventDetailAlbumHeroBlock({
  photos,
  mirrored,
  colW,
  heroStackLayout,
  marginBottom,
  onAlbumPhotoLike,
  onAlbumPhotoPress,
}: Props) {
  const tileProps = { width: colW, marginBottom: 0, onAlbumPhotoLike, onAlbumPhotoPress };
  const stackedColumnStyle = [eventDetailAlbumGridStyles.heroStackColumn, { width: colW }];

  if (mirrored) {
    const [stackedTop, stackedBottom, heroPhoto] = photos;
    return (
      <View style={[eventDetailAlbumGridStyles.masonryRow, { marginBottom }]}>
        <View style={stackedColumnStyle}>
          <EventDetailAlbumTile
            photo={stackedTop}
            height={heroStackLayout.rightTileHeight}
            {...tileProps}
          />
          <EventDetailAlbumTile
            photo={stackedBottom}
            height={heroStackLayout.rightTileHeight}
            {...tileProps}
          />
        </View>
        <EventDetailAlbumTile
          photo={heroPhoto}
          height={heroStackLayout.leftHeight}
          {...tileProps}
        />
      </View>
    );
  }

  const [heroPhoto, stackedTop, stackedBottom] = photos;
  return (
    <View style={[eventDetailAlbumGridStyles.masonryRow, { marginBottom }]}>
      <EventDetailAlbumTile
        photo={heroPhoto}
        height={heroStackLayout.leftHeight}
        {...tileProps}
      />
      <View style={stackedColumnStyle}>
        <EventDetailAlbumTile
          photo={stackedTop}
          height={heroStackLayout.rightTileHeight}
          {...tileProps}
        />
        <EventDetailAlbumTile
          photo={stackedBottom}
          height={heroStackLayout.rightTileHeight}
          {...tileProps}
        />
      </View>
    </View>
  );
});
