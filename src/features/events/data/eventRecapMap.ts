import { normalizeMediaLikesCount } from './eventMediaMap';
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
import {
  DEFAULT_RECAP_SETTINGS,
  type EventRecapBundle,
  type RecapChallenge,
  type RecapChallengeOption,
  type RecapPhoto,
  type RecapSettings,
  type RecapSlide,
} from '@/src/features/event-detail/data/eventRecap';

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

function galleryStory(raw: unknown): RecapSlide[] {
  const photos = photosFromMediaItems(raw);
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

function mapChallengeOptions(raw: EventRecapChallengeOptionApi[] | undefined): RecapChallengeOption[] {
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

function quizCorrectRate(challenge: RecapChallenge): number {
  if (challenge.variant !== 'closedWithAnswer') {
    return 1;
  }
  const total = challenge.totalCorrect + challenge.totalWrong;
  return total > 0 ? challenge.totalCorrect / total : 1;
}

/** Hardest quiz first, then other challenge buckets — one story for the group. */
function challengesStory(raw: EventRecapChallengesApi | null | undefined): RecapSlide[] {
  const source = raw && typeof raw === 'object' ? raw : null;
  if (!source && !__DEV__) {
    return [];
  }
  const buckets = source ?? {};
  const closedWithAnswer = challengesFromList(
    __DEV__ ? DEV_CLOSED_WITH_ANSWER : [],
    mapClosedWithAnswer,
  ).sort((a, b) => quizCorrectRate(a) - quizCorrectRate(b));
  const challenges = [
    ...closedWithAnswer,
    ...challengesFromList(buckets.closed_no_answer, mapClosedNoAnswer),
    ...challengesFromList(buckets.photo, mapPhotoChallenge),
    ...challengesFromList(__DEV__ ? DEV_OPEN_CHALLENGES : [], mapOpenChallenge),
  ];
  if (challenges.length === 0) {
    return [];
  }
  return [{ id: 'challenges', group: 'challenges', kind: 'challenges', challenges }];
}

/** Maps GET /api/events/:id/recap `data` into recap stories (groups with photos). */
export function mapEventRecapApiToBundle(data: EventRecapApiData): EventRecapBundle {
  return {
    settings: mapSettings(data.settings),
    slides: [
      ...galleryStory(data.gallery),
      ...topPhotosStory(data.top_photos),
      ...challengesStory(data.challenges),
      ...rankingStory(data.ranking),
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
