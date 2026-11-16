import {
  eventMediaKind,
  isEventMediaProcessingFailed,
  normalizeMediaLikesCount,
} from './eventMediaMap';
import { mapRankingApiItemsToRows } from './eventRankingMap';
import { resolveApiAssetUrl } from '@/src/core/api/resolveApiAssetUrl';
import type {
  EventMediaApiItem,
  EventRankingApiItem,
  EventRecapApiData,
  EventRecapChallengeClosedNoAnswerApi,
  EventRecapChallengeClosedWithAnswerApi,
  EventRecapChallengeOpenApi,
  EventRecapChallengeOptionApi,
  EventRecapChallengePhotoApi,
  EventRecapChallengesApi,
  EventRecapSettingsApi,
} from '@/src/core/api/types';
import { useRecapDevFixtures } from '@/src/core/config/appEnvironment';
import {
  DEFAULT_RECAP_SETTINGS,
  compareClosedQuizDifficulty,
  recapChallengeFrames,
  type EventRecapBundle,
  type RecapChallenge,
  type RecapChallengeClosedWithAnswer,
  type RecapChallengeOption,
  type RecapPhoto,
  type RecapSettings,
  type RecapSlide,
} from '@/src/features/event-detail/data/eventRecap';
import { getMockEventRecap } from '@/src/features/events/data/mocks/mockLists';

/** Mock catalog event that holds a full recap sample (gallery, photos, challenges, ranking). */
const RECAP_DEV_FIXTURE_EVENT_ID = '9001';

function asBool(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

function asNumber(value: unknown): number {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === 'string') {
    const parsed = Number(value.trim());
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

function mapSettings(raw: EventRecapApiData['settings']): RecapSettings {
  return {
    gallery: asBool(raw?.gallery, DEFAULT_RECAP_SETTINGS.gallery),
    topPhotos: asBool(raw?.top_photos, DEFAULT_RECAP_SETTINGS.topPhotos),
    challenges: asBool(raw?.challenges, DEFAULT_RECAP_SETTINGS.challenges),
    ranking: asBool(raw?.ranking, DEFAULT_RECAP_SETTINGS.ranking),
  };
}

function isPhotoMediaItem(value: unknown): value is EventMediaApiItem {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const item = value as EventMediaApiItem;
  const type = (item.type ?? 'photo').trim().toLowerCase();
  return type === 'photo' && Boolean(item.path?.trim());
}

/** Gallery / top-photo media in API order. */
function photosFromMediaItems(raw: unknown): RecapPhoto[] {
  const rows = Array.isArray(raw) ? raw : raw == null ? [] : [raw];
  return rows.filter(isPhotoMediaItem).map((item) => ({
    id: String(item.id),
    imageUrl: resolveApiAssetUrl(item.path),
    likes: normalizeMediaLikesCount(item.likes_count),
  }));
}

function isGalleryMediaItem(value: unknown): value is EventMediaApiItem {
  if (isPhotoMediaItem(value)) {
    return true;
  }
  if (!value || typeof value !== 'object') {
    return false;
  }
  const item = value as EventMediaApiItem;
  return (
    eventMediaKind(item) === 'video' &&
    Boolean(item.path?.trim()) &&
    !isEventMediaProcessingFailed(item)
  );
}

function videoDurationMs(raw: unknown): number | undefined {
  const n = typeof raw === 'string' ? Number(raw.trim()) : raw;
  return typeof n === 'number' && Number.isFinite(n) && n > 0 ? Math.round(n * 1000) : undefined;
}

/** Gallery photos and videos in API order. Videos use their thumbnail as `imageUrl`. */
function galleryItemsFromMediaItems(raw: unknown): RecapPhoto[] {
  const rows = Array.isArray(raw) ? raw : raw == null ? [] : [raw];
  return rows.filter(isGalleryMediaItem).map((item): RecapPhoto => {
    const base = {
      id: String(item.id),
      likes: normalizeMediaLikesCount(item.likes_count),
    };
    if (eventMediaKind(item) !== 'video') {
      return { ...base, imageUrl: resolveApiAssetUrl(item.path) };
    }
    const thumbnailPath = item.thumbnail_path?.trim();
    const durationMs = videoDurationMs(item.duration_seconds);
    return {
      ...base,
      imageUrl: thumbnailPath ? resolveApiAssetUrl(thumbnailPath) : '',
      videoUrl: resolveApiAssetUrl(item.path),
      ...(durationMs ? { durationMs } : {}),
    };
  });
}

function galleryStory(raw: unknown): RecapSlide[] {
  const photos = galleryItemsFromMediaItems(raw);
  if (photos.length === 0) {
    return [];
  }
  return [{ id: 'gallery', group: 'gallery', kind: 'gallery', photos }];
}

function topPhotosStory(raw: unknown): RecapSlide[] {
  const photos = photosFromMediaItems(raw);
  if (photos.length === 0) {
    return [];
  }
  return [{ id: 'topPhotos', group: 'topPhotos', kind: 'topPhotos', photos }];
}

function isRankingApiItem(value: unknown): value is EventRankingApiItem {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const item = value as EventRankingApiItem;
  return typeof item.id === 'number' && typeof item.name === 'string';
}

/** Ranking guests in API order, one story for the group. */
function rankingStory(raw: unknown): RecapSlide[] {
  const rows = Array.isArray(raw) ? raw : raw == null ? [] : [raw];
  const rankings = mapRankingApiItemsToRows(rows.filter(isRankingApiItem));
  if (rankings.length === 0) {
    return [];
  }
  return [{ id: 'ranking', group: 'ranking', kind: 'ranking', rankings }];
}

function mapChallengeOptions(
  raw: EventRecapChallengeOptionApi[] | undefined,
): RecapChallengeOption[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  return raw
    .filter((item) => item && typeof item.option === 'string')
    .map((item) => ({
      id: String(item.id),
      label: item.option.trim(),
      totalAnswers: asNumber(item.total_answers),
    }));
}

function mapClosedWithAnswer(item: EventRecapChallengeClosedWithAnswerApi): RecapChallenge | null {
  if (typeof item.id !== 'number') {
    return null;
  }
  return {
    variant: 'closedWithAnswer',
    id: String(item.id),
    title: item.title?.trim() ?? '',
    question: item.question?.trim() ?? '',
    options: mapChallengeOptions(item.options),
    correctOptionId: String(item.correct_option?.id ?? ''),
    totalCorrect: asNumber(item.total_correct),
    totalWrong: asNumber(item.total_wrong),
  };
}

function mapClosedNoAnswer(item: EventRecapChallengeClosedNoAnswerApi): RecapChallenge | null {
  if (typeof item.id !== 'number') {
    return null;
  }
  return {
    variant: 'closedNoAnswer',
    id: String(item.id),
    title: item.title?.trim() ?? '',
    question: item.question?.trim() ?? '',
    options: mapChallengeOptions(item.options),
  };
}

function mapPhotoChallenge(item: EventRecapChallengePhotoApi): RecapChallenge | null {
  if (typeof item.id !== 'number') {
    return null;
  }
  const photos = Array.isArray(item.top_photos) ? item.top_photos : [];
  return {
    variant: 'photo',
    id: String(item.id),
    title: item.title?.trim() ?? '',
    question: item.question?.trim() ?? '',
    topPhotoUrls: photos.filter(isPhotoMediaItem).map((photo) => resolveApiAssetUrl(photo.path)),
  };
}

function mapOpenChallenge(item: EventRecapChallengeOpenApi): RecapChallenge | null {
  if (typeof item.id !== 'number') {
    return null;
  }
  const answers = Array.isArray(item.answers) ? item.answers : [];
  return {
    variant: 'open',
    id: String(item.id),
    title: item.title?.trim() ?? '',
    question: item.question?.trim() ?? '',
    answers: answers
      .filter((answer) => answer && typeof answer.text === 'string' && answer.text.trim())
      .map((answer) => ({
        text: answer.text.trim(),
        totalAnswers: asNumber(answer.total_answers),
      })),
  };
}

function challengesFromList<T>(
  items: T[] | null | undefined,
  mapItem: (item: T) => RecapChallenge | null,
): RecapChallenge[] {
  if (!Array.isArray(items)) {
    return [];
  }
  return items.flatMap((item) => {
    const challenge = mapItem(item);
    return challenge ? [challenge] : [];
  });
}

const DEV_CLOSED_WITH_ANSWER: EventRecapChallengeClosedWithAnswerApi[] = [
  {
    id: 101,
    title: 'El reto más difícil',
    question: '¿Dónde será la luna de miel?',
    options: [
      { id: 1, option: 'Jamaica', total_answers: 18 },
      { id: 2, option: 'Italia', total_answers: 41 },
      { id: 3, option: 'Maldivas', total_answers: 41 },
    ],
    correct_option: { id: 1, option: 'Jamaica' },
    total_correct: 18,
    total_wrong: 82,
  },
  {
    id: 102,
    title: 'Trivia de la pareja',
    question: '¿En qué año se conocieron?',
    options: [
      { id: 4, option: '2015', total_answers: 22 },
      { id: 5, option: '2017', total_answers: 35 },
      { id: 6, option: '2018', total_answers: 28 },
      { id: 7, option: '2019', total_answers: 15 },
    ],
    correct_option: { id: 5, option: '2017' },
    total_correct: 35,
    total_wrong: 65,
  },
  {
    id: 103,
    title: 'Trivia de la pareja',
    question: '¿Quién dijo "te quiero" primero?',
    options: [
      { id: 8, option: 'La novia', total_answers: 57 },
      { id: 9, option: 'El novio', total_answers: 43 },
    ],
    correct_option: { id: 9, option: 'El novio' },
    total_correct: 43,
    total_wrong: 57,
  },
  {
    id: 104,
    title: 'Trivia de la pareja',
    question: '¿Cuál es la comida favorita de la novia?',
    options: [
      { id: 10, option: 'Ceviche', total_answers: 30 },
      { id: 11, option: 'Sushi', total_answers: 26 },
      { id: 12, option: 'Lomo saltado', total_answers: 24 },
      { id: 13, option: 'Pizza', total_answers: 20 },
    ],
    correct_option: { id: 11, option: 'Sushi' },
    total_correct: 26,
    total_wrong: 74,
  },
  {
    id: 105,
    title: 'Trivia de la pareja',
    question: '¿Dónde fue su primera cita?',
    options: [
      { id: 14, option: 'En el cine', total_answers: 12 },
      { id: 15, option: 'En la playa', total_answers: 64 },
      { id: 16, option: 'En un café', total_answers: 24 },
    ],
    correct_option: { id: 15, option: 'En la playa' },
    total_correct: 64,
    total_wrong: 36,
  },
];

const DEV_CLOSED_NO_ANSWER: EventRecapChallengeClosedNoAnswerApi[] = [
  {
    id: 201,
    title: 'La fiesta',
    question: '¿Qué canción no puede faltar?',
    options: [
      { id: 21, option: 'Vivir mi vida', total_answers: 46 },
      { id: 22, option: 'Despacito', total_answers: 28 },
      { id: 23, option: 'Provenza', total_answers: 26 },
    ],
  },
  {
    id: 202,
    title: 'La fiesta',
    question: '¿A qué hora se acaba la fiesta?',
    options: [
      { id: 24, option: '1 a.m.', total_answers: 11 },
      { id: 25, option: '3 a.m.', total_answers: 38 },
      { id: 26, option: '5 a.m.', total_answers: 34 },
      { id: 27, option: 'Hasta el amanecer', total_answers: 17 },
    ],
  },
  {
    id: 203,
    title: 'La fiesta',
    question: '¿Quién baila más?',
    options: [
      { id: 28, option: 'La novia', total_answers: 62 },
      { id: 29, option: 'El novio', total_answers: 38 },
    ],
  },
];

const DEV_OPEN_CHALLENGES: EventRecapChallengeOpenApi[] = [
  {
    id: 132,
    title: 'Apodos del novio',
    question: 'Apodos del novio',
    answers: [
      { text: 'Gordo', total_answers: 18 },
      { text: 'Pelusa', total_answers: 14 },
      { text: 'Guille', total_answers: 13 },
      { text: 'Oso', total_answers: 12 },
      { text: 'Chanchi', total_answers: 8 },
      { text: 'Potorongo', total_answers: 7 },
      { text: 'Peluca', total_answers: 6 },
      { text: 'Toro', total_answers: 6 },
      { text: 'Barril', total_answers: 4 },
      { text: 'Tanque', total_answers: 4 },
      { text: 'Rulo', total_answers: 4 },
      { text: 'Bola 8', total_answers: 3 },
      { text: 'Tito', total_answers: 3 },
      { text: 'Chupete', total_answers: 2 },
      { text: 'Chemo', total_answers: 2 },
      { text: 'mono', total_answers: 2 },
      { text: 'chiki', total_answers: 1 },
    ],
  },
];

/** Hardest closed quiz first, then polls with no correct answer and the other buckets. */
function challengesStory(raw: EventRecapChallengesApi | null | undefined): RecapSlide[] {
  const source = raw && typeof raw === 'object' ? raw : null;
  if (!source) {
    return [];
  }
  const closedWithAnswer = challengesFromList(source.closed_with_answer, mapClosedWithAnswer)
    .filter(
      (challenge): challenge is RecapChallengeClosedWithAnswer =>
        challenge.variant === 'closedWithAnswer',
    )
    .sort(compareClosedQuizDifficulty);
  const challenges = [
    ...closedWithAnswer,
    ...challengesFromList(source.closed_no_answer, mapClosedNoAnswer),
    ...challengesFromList(source.photo, mapPhotoChallenge),
    ...challengesFromList(source.open, mapOpenChallenge),
  ];
  if (challenges.length === 0) {
    return [];
  }
  return [
    {
      id: 'challenges',
      group: 'challenges',
      kind: 'challenges',
      challenges,
      frames: recapChallengeFrames(challenges),
    },
  ];
}

/**
 * Full recap fixture (gallery, top photos, challenges, ranking).
 * Prefer mock catalog event; fall back to in-file challenge samples.
 */
function recapDevFixturePayload(api: EventRecapApiData): EventRecapApiData {
  const mock = getMockEventRecap(RECAP_DEV_FIXTURE_EVENT_ID);
  return {
    settings: mock?.settings ?? api.settings,
    gallery: mock?.gallery ?? api.gallery,
    top_photos: mock?.top_photos ?? api.top_photos,
    ranking: mock?.ranking ?? api.ranking,
    challenges: {
      closed_with_answer: DEV_CLOSED_WITH_ANSWER,
      closed_no_answer: DEV_CLOSED_NO_ANSWER,
      photo: mock?.challenges?.photo ?? api.challenges?.photo ?? null,
      open: DEV_OPEN_CHALLENGES,
    },
  };
}

/** Maps GET /api/events/:id/recap `data` into recap stories (groups with photos). */
export function mapEventRecapApiToBundle(data: EventRecapApiData): EventRecapBundle {
  const payload = useRecapDevFixtures ? recapDevFixturePayload(data) : data;
  return {
    settings: mapSettings(payload.settings),
    slides: [
      ...galleryStory(payload.gallery),
      ...topPhotosStory(payload.top_photos),
      ...challengesStory(payload.challenges),
      ...rankingStory(payload.ranking),
    ],
  };
}

export function recapSettingsToApi(settings: RecapSettings): EventRecapSettingsApi {
  return {
    gallery: settings.gallery,
    top_photos: settings.topPhotos,
    challenges: settings.challenges,
    ranking: settings.ranking,
  };
}

export function recapSettingsFromApi(raw: EventRecapSettingsApi): RecapSettings {
  return mapSettings(raw);
}
