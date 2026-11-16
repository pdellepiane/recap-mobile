import { resolveApiAssetUrl } from '@/src/core/api/resolveApiAssetUrl';
import type { EventPersonApiItem } from '@/src/core/api/types';
import type { AlbumPerson } from '@/src/features/event-detail/data/eventAlbumPeople';

export function mapEventPersonApiItem(item: EventPersonApiItem): AlbumPerson {
  const crop = item.crop_url?.trim() ?? '';
  const count = item.photos_count;
  return {
    id: String(item.id),
    name: item.name?.trim() ?? '',
    cropUrl: crop ? resolveApiAssetUrl(crop) : '',
    photosCount: typeof count === 'number' && Number.isFinite(count) ? Math.max(0, count) : 0,
    isHidden: item.is_hidden === true,
  };
}

export function mapEventPeopleApiItems(items: EventPersonApiItem[]): AlbumPerson[] {
  return items.map(mapEventPersonApiItem);
}
