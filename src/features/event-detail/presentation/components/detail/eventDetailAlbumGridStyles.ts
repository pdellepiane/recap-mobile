import { EVENT_ALBUM_COL_GAP } from '../../../data/eventAlbumLayout';
import { StyleSheet } from 'react-native';

export const eventDetailAlbumGridStyles = StyleSheet.create({
  masonryRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: EVENT_ALBUM_COL_GAP,
  },
  heroStackColumn: {
    gap: EVENT_ALBUM_COL_GAP,
  },
});
