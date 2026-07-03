import type { AlbumPhoto } from './eventAlbum';
import { PixelRatio } from 'react-native';

export const EVENT_ALBUM_SCROLL_PADDING_X = 20;
export const EVENT_ALBUM_COL_GAP = 8;
/** Figma (375 frame, 20px padding, 8px col gap): col ≈ 163.5 → left 242px. */
const FIGMA_HERO_COL_WIDTH = 163.5;
const FIGMA_HERO_LEFT_HEIGHT = 242;

export type AlbumLayoutBlock =
  | { type: 'single'; photos: [AlbumPhoto] }
  | { type: 'pair'; photos: [AlbumPhoto, AlbumPhoto] }
  | {
      type: 'hero';
      mirrored: boolean;
      photos: [AlbumPhoto, AlbumPhoto, AlbumPhoto];
    };

export type HeroStackLayout = {
  leftHeight: number;
  rightTileHeight: number;
};

function roundLayout(value: number): number {
  return PixelRatio.roundToNearestPixel(value);
}

export function computeHeroStackLayout(colWidth: number): HeroStackLayout {
  const scale = colWidth / FIGMA_HERO_COL_WIDTH;
  const leftHeight = roundLayout(FIGMA_HERO_LEFT_HEIGHT * scale);
  return {
    leftHeight,
    rightTileHeight: roundLayout((leftHeight - EVENT_ALBUM_COL_GAP) / 2),
  };
}

/**
 * Groups photos into layout blocks: hero (3) while possible, then pair (2) or single (1).
 * Each hero block alternates normal (large left) vs mirrored (large right).
 */
export function buildAlbumLayoutBlocks(photos: AlbumPhoto[]): AlbumLayoutBlock[] {
  const blocks: AlbumLayoutBlock[] = [];
  let index = 0;
  let heroBlockIndex = 0;

  while (index < photos.length) {
    const remaining = photos.length - index;

    if (remaining >= 3) {
      blocks.push({
        type: 'hero',
        mirrored: heroBlockIndex % 2 === 1,
        photos: [photos[index], photos[index + 1], photos[index + 2]],
      });
      index += 3;
      heroBlockIndex += 1;
      continue;
    }

    if (remaining === 2) {
      blocks.push({ type: 'pair', photos: [photos[index], photos[index + 1]] });
      index += 2;
      continue;
    }

    blocks.push({ type: 'single', photos: [photos[index]] });
    index += 1;
  }

  return blocks;
}

export function albumLayoutBlockKey(block: AlbumLayoutBlock): string {
  return block.photos.map((photo) => photo.id).join('-');
}
