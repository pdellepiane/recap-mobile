import type { AlbumPhoto } from '@/src/features/event-detail/data/eventAlbum';
import type { AlbumPerson } from '@/src/features/event-detail/data/eventAlbumPeople';

const MEDIA_PAGE_SIZE = 12;

const NAMES = [
  'Carlos',
  'María',
  'Andrea',
  'Javier',
  'Diego',
  'Lucía',
  'Camila',
  'Mateo',
  'Valentina',
  'Sofía',
  'Andrés',
  'Renata',
  'Nicolás',
  'Elena',
  'Martín',
  'Paula',
  'Joaquín',
  'Isabella',
  'Tomás',
  'Daniela',
  'Sebastián',
  'Ana',
  'Hugo',
  'Carla',
];

const peopleByEvent = new Map<string, AlbumPerson[]>();
const movedPhotoIds = new Map<string, Set<string>>();

function portrait(index: number): string {
  return `https://i.pravatar.cc/300?img=${(index % 70) + 1}`;
}

function seedPeople(): AlbumPerson[] {
  return NAMES.map((name, index) => {
    const hidden = index >= 20;
    return {
      id: String(index + 1),
      name: hidden ? '' : name,
      cropUrl: portrait(index + 1),
      photosCount: hidden ? 8 - (index - 20) : 48 - index * 2,
      isHidden: hidden,
    };
  });
}

function peopleFor(eventId: string): AlbumPerson[] {
  const existing = peopleByEvent.get(eventId);
  if (existing) {
    return existing;
  }
  const seeded = seedPeople();
  peopleByEvent.set(eventId, seeded);
  return seeded;
}

function byPhotos(people: AlbumPerson[]): AlbumPerson[] {
  return [...people].sort((a, b) => b.photosCount - a.photosCount);
}

/** 24 people (20 visible, 4 hidden) for any event while the fixture flag is on. */
export function getMockAlbumPeople(eventId: string): AlbumPerson[] {
  return byPhotos(peopleFor(eventId));
}

export function patchMockAlbumPerson(
  eventId: string,
  personId: string,
  body: { name?: string; is_hidden?: boolean },
): AlbumPerson | null {
  const person = peopleFor(eventId).find((item) => item.id === personId);
  if (!person) {
    return null;
  }
  if (body.name !== undefined) {
    person.name = body.name.trim();
  }
  if (body.is_hidden !== undefined) {
    person.isHidden = body.is_hidden;
  }
  return { ...person };
}

export function mergeMockAlbumPeople(
  eventId: string,
  personId: string,
  intoPersonId: string,
  photoId?: string | null,
): AlbumPerson | null {
  const people = peopleFor(eventId);
  const source = people.find((item) => item.id === personId);
  const target = people.find((item) => item.id === intoPersonId);
  if (!source || !target || source.id === target.id) {
    return null;
  }
  if (photoId) {
    source.photosCount = Math.max(0, source.photosCount - 1);
    target.photosCount += 1;
    const key = `${eventId}:${personId}`;
    const moved = movedPhotoIds.get(key) ?? new Set<string>();
    moved.add(photoId);
    movedPhotoIds.set(key, moved);
    return { ...source };
  }
  target.photosCount += source.photosCount;
  if (!target.name && source.name) {
    target.name = source.name;
  }
  peopleByEvent.set(
    eventId,
    people.filter((item) => item.id !== source.id),
  );
  return { ...target };
}

export function getMockAlbumPersonMedia(
  eventId: string,
  personId: string,
  page = 1,
): { items: AlbumPhoto[]; hasMore: boolean; currentPage: number; total: number } {
  const person = peopleFor(eventId).find((item) => item.id === personId);
  const moved = movedPhotoIds.get(`${eventId}:${personId}`) ?? new Set<string>();
  const visibleCount = person?.photosCount ?? 0;
  const totalGenerated = visibleCount + moved.size;
  const visible: AlbumPhoto[] = [];
  for (let index = 0; index < totalGenerated; index += 1) {
    const id = `mock-person-${eventId}-${personId}-${index}`;
    if (moved.has(id)) {
      continue;
    }
    visible.push({
      id,
      uri: `https://picsum.photos/id/${(index * 7 + Number(personId) * 3) % 200}/800/800`,
      aspectRatio: 1,
      authorShort: person?.name || 'Foto',
      likes: index % 5,
    });
  }
  const total = visible.length;
  const currentPage = page > 0 ? page : 1;
  const start = (currentPage - 1) * MEDIA_PAGE_SIZE;
  const items = visible.slice(start, start + MEDIA_PAGE_SIZE);
  return {
    items,
    hasMore: start + items.length < total,
    currentPage,
    total,
  };
}
