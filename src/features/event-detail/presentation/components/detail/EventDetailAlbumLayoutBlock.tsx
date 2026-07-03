import type { AlbumLayoutBlock, HeroStackLayout } from '../../../data/eventAlbumLayout';
import { EVENT_ALBUM_COL_GAP } from '../../../data/eventAlbumLayout';
import { EventDetailAlbumHeroBlock } from './EventDetailAlbumHeroBlock';
import { EventDetailAlbumPairBlock } from './EventDetailAlbumPairBlock';
import { EventDetailAlbumSingleBlock } from './EventDetailAlbumSingleBlock';
import type { EventDetailAlbumTileHandlers } from './EventDetailAlbumTileHandlers';
import { memo } from 'react';

type Props = EventDetailAlbumTileHandlers & {
  block: AlbumLayoutBlock;
  contentW: number;
  colW: number;
  heroStackLayout: HeroStackLayout;
  isLastBlock: boolean;
};

export const EventDetailAlbumLayoutBlock = memo(function EventDetailAlbumLayoutBlock({
  block,
  contentW,
  colW,
  heroStackLayout,
  isLastBlock,
  onAlbumPhotoLike,
  onAlbumPhotoPress,
}: Props) {
  const marginBottom = isLastBlock ? 0 : EVENT_ALBUM_COL_GAP;

  if (block.type === 'single') {
    return (
      <EventDetailAlbumSingleBlock
        photo={block.photos[0]}
        contentW={contentW}
        marginBottom={marginBottom}
        onAlbumPhotoLike={onAlbumPhotoLike}
        onAlbumPhotoPress={onAlbumPhotoPress}
      />
    );
  }

  if (block.type === 'pair') {
    return (
      <EventDetailAlbumPairBlock
        photos={block.photos}
        colW={colW}
        marginBottom={marginBottom}
        onAlbumPhotoLike={onAlbumPhotoLike}
        onAlbumPhotoPress={onAlbumPhotoPress}
      />
    );
  }

  return (
    <EventDetailAlbumHeroBlock
      photos={block.photos}
      mirrored={block.mirrored}
      colW={colW}
      heroStackLayout={heroStackLayout}
      marginBottom={marginBottom}
      onAlbumPhotoLike={onAlbumPhotoLike}
      onAlbumPhotoPress={onAlbumPhotoPress}
    />
  );
});
