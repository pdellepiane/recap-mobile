import { cacheEventChallengeApiItems } from '../eventChallengeApiItemCache';
import {
  normalizeChallengesFromApi,
  parseChallengeAnswerEarnedPoints,
} from '../eventChallengesMap';
import { seedEventChallengeQuizzesFromApi } from '../eventChallengesQuizSeed';
import { mapEventDetailDataToDomain, mapHomeEventApiItemToDomain } from '../eventDomainMap';
import {
  batchRejectionCode,
  batchRejectionMessage,
  chunkEventMediaBatch,
  outcomesFromBatchItems,
  parsePointsEarned,
  summarizeOutcomes,
  type EventMediaBatchUploadResult,
  type EventMediaUploadOutcome,
  type IndexedPreparedFile,
} from '../eventMediaBatchUpload';
import {
  mapEventMediaApiToAlbumPhotos,
  mapEventMediaApiToStorySlides,
  normalizeMediaLikesCount,
} from '../eventMediaMap';
import { buildEventMediaBatchFormData, buildEventMediaFormData } from '../eventMediaUpload';
import { mapEventPeopleApiItems, mapEventPersonApiItem } from '../eventPeopleMap';
import { mapRankingApiItemsToRows } from '../eventRankingMap';
import { patchCachedEventRecapSettings, setCachedEventRecap } from '../eventRecapCache';
import {
  mapEventRecapApiToBundle,
  recapSettingsFromApi,
  recapSettingsToApi,
} from '../eventRecapMap';
import { replaceCachedEventStorySlides, setCachedEventStorySlides } from '../eventStoriesCache';
import {
  getCachedHomeEvent,
  rememberPrefetchedEventDetail,
  upsertCachedHomeEvent,
} from '../homeEventCache';
import {
  EVENT_MEDIA_MAX_FILE_BYTES,
  prepareEventMediaSource,
  prepareEventMediaUploadFile,
  type EventMediaUploadSource,
} from '../prepareEventMediaUploadFile';
import {
  questionSuggestionFromApiItem,
  type QuestionSuggestion,
} from '../questionSuggestionFromApi';
import { eventPaths, homePaths, integrationPaths } from '@/src/core/api/paths';
import { resolveApiAssetUrl } from '@/src/core/api/resolveApiAssetUrl';
import type {
  EventChallengeAnswerPostBody,
  EventChallengeAnswerPostResponse,
  EventChallengeCreateResponse,
  EventChallengeDeleteResponse,
  EventChallengePhotoSuggestionsResponse,
  EventChallengePostBody,
  EventChallengePutBody,
  EventChallengeQuestionSuggestionsResponse,
  EventChallengeUpdateResponse,
  EventChallengesListResponse,
  EventChallengesPendingResponse,
  EventCreatePostBody,
  EventDetailApiResponse,
  EventHostInvitePostBody,
  EventHostInvitePostResponse,
  EventHostInvitationsDeleteResponse,
  EventHostDeleteResponse,
  EventUpdatePatchBody,
  EventMediaApiItem,
  EventMediaBatchResponse,
  EventMediaDeleteResponse,
  EventMediaItemResponse,
  EventMediaLikeResponse,
  EventMediaListResponse,
  EventMediaPostResponse,
  EventMediaSearchResponse,
  EventMediaUploadParams,
  EventPeopleListResponse,
  EventPersonMergeBody,
  EventPersonPatchBody,
  EventPersonResponse,
  EventPhotosExportResponse,
  EventJoinPostBody,
  EventJoinPostResponse,
  SinEnvolturasEventsListResponse,
  SinEnvolturasImportResponse,
  EventRankingListResponse,
  EventReactionKind,
  EventReactionPostResponse,
  EventChallengeResultsResponse,
  EventRecapGetResponse,
  EventRecapSettingsPatchResponse,
  EventSettingsPatchBody,
  EventSettingsPatchResponse,
  HomeBannerItem,
  HomeBannersListResponse,
  HomeEventsListResponse,
} from '@/src/core/api/types';
import { useAlbumPeopleFixtures, useMockLists } from '@/src/core/config/appEnvironment';
import { isApiRequestError } from '@/src/core/http/ApiRequestError';
import type { FetchOpts } from '@/src/core/http/FetchOpts';
import type { HttpClient } from '@/src/core/http/HttpClient';
import { isAbortError } from '@/src/core/http/isAbortError';
import type { Event as DomainEvent } from '@/src/domain/entities';
import {
  mapChallengeResults,
  setCachedChallengeQuizResult,
} from '@/src/features/event-detail/data/challengeResults';
import type { AlbumPhoto } from '@/src/features/event-detail/data/eventAlbum';
import type { AlbumPerson } from '@/src/features/event-detail/data/eventAlbumPeople';
import { getEventChallengeQuiz } from '@/src/features/event-detail/data/eventChallengeQuiz';
import {
  cacheEventChallengesFromRemote,
  getEventChallenges,
  type EventChallenge,
} from '@/src/features/event-detail/data/eventChallenges';
import { emitEventChallengesListRefresh } from '@/src/features/event-detail/data/eventChallengesListRefresh';
import {
  mapInvitedEventHost,
  type InvitedEventHost,
} from '@/src/features/event-detail/data/eventHosts';
import { buildEventMediaSelfieFormData } from '@/src/features/event-detail/data/eventMediaSelfieUpload';
import type { RankingRow } from '@/src/features/event-detail/data/eventRanking';
import type { EventRecapBundle, RecapSettings } from '@/src/features/event-detail/data/eventRecap';
import type { EventStorySlide } from '@/src/features/event-detail/data/eventStories';
import { compactEventUpdateBody } from '@/src/features/event-detail/data/eventUpdate';
import {
  getFinishedChallengeSnapshot,
  mapFinishedChallengeSnapshot,
  quizResultForChallenge,
  setFinishedChallengeSnapshot,
  type FinishedChallengeSnapshot,
  type FinishedQuizResult,
} from '@/src/features/event-detail/data/finishedChallengeResults';
import {
  getMockAlbumPeople,
  getMockAlbumPersonMedia,
  mergeMockAlbumPeople,
  patchMockAlbumPerson,
} from '../mocks/mockAlbumPeople';
import {
  getMockCreatedEvent,
  getMockInvitedHost,
  getMockRemovedHost,
  getMockUpdatedEvent,
  getMockEventChallenges,
  getMockEventChallengesPending,
  getMockEventDetail,
  getMockEventIdForInvitationCode,
  getMockEventMedia,
  getMockEventRanking,
  getMockEventRecap,
  getMockEventStorySlides,
  getMockGuestEvents,
  getMockHomeBanners,
  getMockHostEvents,
} from '@/src/features/events/data/mocks/mockLists';
import {
  mapSinEnvolturasEvent,
  sortSinEnvolturasEventsSoonest,
  type SinEnvolturasHostEvent,
} from '@/src/features/events/data/sinEnvolturasEvents';

function parseHomeEventsBody(res: HomeEventsListResponse): DomainEvent[] {
  if (!res.status || !Array.isArray(res.data)) {
    return [];
  }
  return res.data.map(mapHomeEventApiItemToDomain);
}

function parseHomeBannersBody(res: HomeBannersListResponse): HomeBannerItem[] {
  if (!res.status || !Array.isArray(res.data)) {
    return [];
  }
  return res.data;
}

/**
 * Events: home lists and detail use {@link FetchHttpClient} against `EXPO_PUBLIC_API_BASE_URL`.
 * Detail merges the home cache snapshot with GET /api/events/:id.
 */
function bearer(opts?: FetchOpts): FetchOpts {
  return { ...opts, auth: opts?.auth ?? 'bearer' };
}

/** Ensures the signed-in creator is owner when create/import payloads omit `user_id`. */
function stampCreatedEventOwner(
  event: DomainEvent,
  creatorUserId: string | undefined,
): DomainEvent {
  const ownerId = creatorUserId?.trim();
  if (!ownerId || event.ownerUserId?.trim()) {
    return event;
  }
  return {
    ...event,
    ownerUserId: ownerId,
    organizerUserIdsResolved: true,
  };
}

export type FetchEventMediaParams = {
  page?: number;
};

export type FetchEventMediaResult = {
  items: AlbumPhoto[];
  hasMore: boolean;
  currentPage: number;
  total: number;
};

export class EventRepository {
  constructor(private readonly api: HttpClient) {}

  /** Snapshot from the last home feed fetch — instant detail paint before remote returns. */
  getLocalEventById(eventId: string): DomainEvent | null {
    const cached = getCachedHomeEvent(eventId);
    return cached ?? null;
  }

  /** PATCH /api/events/:id/settings — e.g. public guest list visibility. */
  async patchEventSettings(
    eventId: string,
    body: EventSettingsPatchBody,
    opts?: FetchOpts,
  ): Promise<{ is_public: boolean; is_visible: boolean } | null> {
    try {
      const res = await this.api.patch<EventSettingsPatchResponse>(
        eventPaths.settings(eventId),
        body,
        bearer(opts),
      );
      if (
        !res.status ||
        !res.data ||
        typeof res.data.is_public !== 'boolean' ||
        typeof res.data.is_visible !== 'boolean'
      ) {
        return null;
      }
      return res.data;
    } catch (e) {
      if (isAbortError(e)) {
        throw e;
      }
      return null;
    }
  }

  /** GET /api/events/:id. */
  async fetchRemoteEventDetail(eventId: string, opts?: FetchOpts): Promise<DomainEvent | null> {
    if (useMockLists) {
      return getMockEventDetail(eventId);
    }
    try {
      const res = await this.api.get<EventDetailApiResponse>(
        eventPaths.detail(eventId),
        bearer(opts),
      );
      if (!res.status || !res.data) {
        return null;
      }
      return mapEventDetailDataToDomain(res.data);
    } catch (e) {
      if (isAbortError(e)) {
        throw e;
      }
      return null;
    }
  }

  /** POST /api/events/:id/reactions. */
  async postEventReaction(eventId: string, reaction: EventReactionKind): Promise<boolean> {
    try {
      const res = await this.api.post<EventReactionPostResponse>(
        eventPaths.reactions(eventId),
        { reaction },
        { auth: 'bearer' },
      );
      return Boolean(res.status);
    } catch {
      return false;
    }
  }

  /** GET /api/events/:id/ranking. */
  async fetchEventRankingRemote(eventId: string, opts?: FetchOpts): Promise<RankingRow[] | null> {
    if (useMockLists) {
      const ranking = getMockEventRanking(eventId);
      return ranking ? mapRankingApiItemsToRows(ranking) : null;
    }
    try {
      const res = await this.api.get<EventRankingListResponse>(
        eventPaths.ranking(eventId),
        bearer(opts),
      );
      if (!res.status || !Array.isArray(res.data)) {
        return null;
      }
      return mapRankingApiItemsToRows(res.data);
    } catch (e) {
      if (isAbortError(e)) {
        throw e;
      }
      return null;
    }
  }

  /** GET /api/events/:id/media — album grid (paginated). */
  async fetchEventMedia(
    eventId: string,
    params: FetchEventMediaParams = {},
    opts?: FetchOpts,
  ): Promise<FetchEventMediaResult> {
    if (useMockLists) {
      return getMockEventMedia(eventId, params.page);
    }
    try {
      const search = new URLSearchParams();
      if (params.page != null && params.page > 0) {
        search.set('page', String(params.page));
      }
      const query = search.toString();
      const path = query ? `${eventPaths.media(eventId)}?${query}` : eventPaths.media(eventId);

      const res = await this.api.get<EventMediaListResponse>(path, bearer(opts));
      if (!res.status || !res.data || !Array.isArray(res.data.items)) {
        return { items: [], hasMore: false, currentPage: params.page ?? 1, total: 0 };
      }

      const items = mapEventMediaApiToAlbumPhotos(res.data.items);
      const total = typeof res.data.total === 'number' ? res.data.total : items.length;
      return {
        items,
        hasMore: Boolean(res.data.has_more),
        currentPage: res.data.current_page ?? params.page ?? 1,
        total,
      };
    } catch (e) {
      if (isAbortError(e)) {
        throw e;
      }
      return { items: [], hasMore: false, currentPage: params.page ?? 1, total: 0 };
    }
  }

  /** GET /api/events/:id/media/:mediaId — one photo, including `liked_by_me`. */
  async fetchEventMediaItem(
    eventId: string,
    mediaId: string,
    opts?: FetchOpts,
  ): Promise<AlbumPhoto | null> {
    if (useMockLists) {
      const found = await this.fetchEventMediaById(eventId, mediaId, opts);
      return found;
    }
    try {
      const res = await this.api.get<EventMediaItemResponse>(
        eventPaths.mediaItem(eventId, mediaId),
        bearer(opts),
      );
      if (!res.status || !res.data) {
        return null;
      }
      return mapEventMediaApiToAlbumPhotos([res.data])[0] ?? null;
    } catch (e) {
      if (isAbortError(e)) {
        throw e;
      }
      return null;
    }
  }

  /** GET /api/events/:id/media/:mediaId — Finds one album photo by media id (paginates until found). */
  async fetchEventMediaById(
    eventId: string,
    mediaId: string,
    opts?: FetchOpts,
  ): Promise<AlbumPhoto | null> {
    try {
      let page = 1;
      let hasMore = true;

      while (hasMore) {
        const result = await this.fetchEventMedia(eventId, { page }, opts);
        const found = result.items.find((item) => item.id === mediaId);
        if (found) {
          return found;
        }
        hasMore = result.hasMore;
        page += 1;
      }

      return null;
    } catch (e) {
      if (isAbortError(e)) {
        throw e;
      }
      return null;
    }
  }

  /** POST /api/events/:id/media/search — find event media by selfie (AWS Rekognition). */
  async searchEventMediaBySelfie(
    eventId: string,
    selfieUri: string,
    opts?: FetchOpts,
  ): Promise<AlbumPhoto[]> {
    if (useMockLists) {
      return getMockEventMedia(eventId, 1).items.slice(0, 6);
    }
    try {
      const formData = buildEventMediaSelfieFormData(selfieUri);
      const res = await this.api.postFormData<EventMediaSearchResponse>(
        eventPaths.mediaSearch(eventId),
        formData,
        bearer(opts),
      );
      if (!res.status || !Array.isArray(res.data)) {
        return [];
      }
      return mapEventMediaApiToAlbumPhotos(res.data);
    } catch (e) {
      if (isAbortError(e)) {
        throw e;
      }
      return [];
    }
  }

  /** GET /api/events/:id/media — story slides (photos, oldest first; fetches all pages). */
  async fetchEventStorySlides(eventId: string, opts?: FetchOpts): Promise<EventStorySlide[]> {
    if (useMockLists) {
      const slides = getMockEventStorySlides(eventId);
      replaceCachedEventStorySlides(eventId, slides);
      return slides;
    }
    try {
      const allItems: EventMediaApiItem[] = [];
      let page = 1;
      let hasMore = true;
      let completed = true;

      while (hasMore) {
        const search = new URLSearchParams({ page: String(page) });
        const path = `${eventPaths.media(eventId)}?${search.toString()}`;
        const res = await this.api.get<EventMediaListResponse>(path, bearer(opts));
        if (!res.status || !res.data || !Array.isArray(res.data.items)) {
          completed = false;
          break;
        }
        allItems.push(...res.data.items);
        hasMore = Boolean(res.data.has_more);
        page += 1;
        setCachedEventStorySlides(eventId, mapEventMediaApiToStorySlides(allItems));
      }

      const slides = mapEventMediaApiToStorySlides(allItems);
      if (completed) {
        replaceCachedEventStorySlides(eventId, slides);
      }
      return slides;
    } catch (e) {
      if (isAbortError(e)) {
        throw e;
      }
      return [];
    }
  }

  /** GET /api/events/:id/recap — grouped highlight stories. */
  async fetchEventRecap(eventId: string, opts?: FetchOpts): Promise<EventRecapBundle | null> {
    if (useMockLists) {
      const data = getMockEventRecap(eventId);
      if (!data) {
        return null;
      }
      const bundle = mapEventRecapApiToBundle(data);
      setCachedEventRecap(eventId, bundle);
      return bundle;
    }
    try {
      const res = await this.api.get<EventRecapGetResponse>(
        eventPaths.recap(eventId),
        bearer(opts),
      );
      if (!res.status || !res.data) {
        return null;
      }
      const bundle = mapEventRecapApiToBundle(res.data);
      setCachedEventRecap(eventId, bundle);
      return bundle;
    } catch (e) {
      if (isAbortError(e)) {
        throw e;
      }
      return null;
    }
  }

  /** GET /api/events/:id/recap — challenge result buckets for a finished event. */
  async fetchFinishedChallengeSnapshot(
    eventId: string,
    opts?: FetchOpts,
  ): Promise<FinishedChallengeSnapshot | null> {
    if (useMockLists) {
      const data = getMockEventRecap(eventId);
      if (!data) {
        return null;
      }
      const snapshot = mapFinishedChallengeSnapshot(data);
      setFinishedChallengeSnapshot(eventId, snapshot);
      return getFinishedChallengeSnapshot(eventId);
    }
    try {
      const res = await this.api.get<EventRecapGetResponse>(
        eventPaths.recap(eventId),
        bearer(opts),
      );
      if (!res.status || !res.data) {
        return null;
      }
      const snapshot = mapFinishedChallengeSnapshot(res.data);
      setFinishedChallengeSnapshot(eventId, snapshot);
      return getFinishedChallengeSnapshot(eventId);
    } catch (e) {
      if (isAbortError(e)) {
        throw e;
      }
      return null;
    }
  }

  /**
   * GET /api/events/:id/challenges/:challengeId/results.
   * Walks the answers pages (20 per page) so hosts see every respondent, not only the first page.
   * Guests receive `answers: null`; option votes and percentages still come back.
   */
  async fetchChallengeResults(
    eventId: string,
    challengeId: string,
    opts?: FetchOpts,
  ): Promise<FinishedQuizResult | null> {
    if (useMockLists) {
      const snapshot = await this.fetchFinishedChallengeSnapshot(eventId, opts);
      const result = quizResultForChallenge(
        snapshot,
        challengeId,
        getEventChallengeQuiz(challengeId),
      );
      if (result) {
        setCachedChallengeQuizResult(eventId, challengeId, result);
      }
      return result;
    }
    try {
      const path = eventPaths.challengeResults(eventId, challengeId);
      const first = await this.api.get<EventChallengeResultsResponse>(path, bearer(opts));
      if (!first.status || !first.data) {
        return null;
      }
      const items = [...(first.data.answers?.items ?? [])];
      let hasMore = Boolean(first.data.answers?.has_more);
      let page = first.data.answers?.current_page ?? 1;
      let guard = 0;
      while (hasMore && guard < 20) {
        guard += 1;
        page += 1;
        const next = await this.api.get<EventChallengeResultsResponse>(
          `${path}?page=${page}`,
          bearer(opts),
        );
        const pageItems = next.status && next.data?.answers ? (next.data.answers.items ?? []) : [];
        if (pageItems.length === 0) {
          break;
        }
        items.push(...pageItems);
        hasMore = Boolean(next.data?.answers?.has_more);
      }
      const result = mapChallengeResults(challengeId, first.data, items);
      if (result) {
        setCachedChallengeQuizResult(eventId, challengeId, result);
      }
      return result;
    } catch (e) {
      if (isAbortError(e)) {
        throw e;
      }
      return null;
    }
  }

  /** PATCH /api/events/:id/recap/settings — which recap groups guests can see. */
  async patchEventRecapSettings(
    eventId: string,
    settings: RecapSettings,
    opts?: FetchOpts,
  ): Promise<RecapSettings | null> {
    try {
      const res = await this.api.patch<EventRecapSettingsPatchResponse>(
        eventPaths.recapSettings(eventId),
        recapSettingsToApi(settings),
        bearer(opts),
      );
      if (!res.status || !res.data) {
        return null;
      }
      const next = recapSettingsFromApi(res.data);
      patchCachedEventRecapSettings(eventId, next);
      return next;
    } catch (e) {
      if (isAbortError(e)) {
        throw e;
      }
      return null;
    }
  }

  /** POST /api/events/:id/media/:mediaId/likes */
  async postEventMediaLike(
    eventId: string,
    mediaId: string,
  ): Promise<{ liked: boolean; likes_count: number } | null> {
    try {
      const res = await this.api.post<EventMediaLikeResponse>(
        eventPaths.mediaLike(eventId, mediaId),
        {},
        { auth: 'bearer' },
      );
      if (!res.status || !res.data || typeof res.data.liked !== 'boolean') {
        return null;
      }
      return {
        liked: res.data.liked,
        likes_count: normalizeMediaLikesCount(res.data.likes_count),
      };
    } catch {
      return null;
    }
  }

  /** GET /api/events/:id/people — identified faces, most photographed first. */
  async fetchEventPeople(eventId: string, opts?: FetchOpts): Promise<AlbumPerson[]> {
    if (useAlbumPeopleFixtures) {
      return getMockAlbumPeople(eventId);
    }
    try {
      const res = await this.api.get<EventPeopleListResponse>(eventPaths.people(eventId), bearer(opts));
      if (!res.status || !Array.isArray(res.data?.items)) {
        return [];
      }
      return mapEventPeopleApiItems(res.data.items);
    } catch (e) {
      if (isAbortError(e)) {
        throw e;
      }
      return [];
    }
  }

  /** GET /api/events/:id/people/:personId/media — photos where the person appears. */
  async fetchEventPersonMedia(
    eventId: string,
    personId: string,
    params: { page?: number } = {},
    opts?: FetchOpts,
  ): Promise<FetchEventMediaResult> {
    if (useAlbumPeopleFixtures) {
      return getMockAlbumPersonMedia(eventId, personId, params.page);
    }
    try {
      const search = new URLSearchParams();
      if (params.page != null && params.page > 0) {
        search.set('page', String(params.page));
      }
      const query = search.toString();
      const path = query
        ? `${eventPaths.personMedia(eventId, personId)}?${query}`
        : eventPaths.personMedia(eventId, personId);
      const res = await this.api.get<EventMediaListResponse>(path, bearer(opts));
      if (!res.status || !res.data || !Array.isArray(res.data.items)) {
        return { items: [], hasMore: false, currentPage: params.page ?? 1, total: 0 };
      }
      const items = mapEventMediaApiToAlbumPhotos(res.data.items);
      const total = typeof res.data.total === 'number' ? res.data.total : items.length;
      return {
        items,
        hasMore: Boolean(res.data.has_more),
        currentPage: res.data.current_page ?? params.page ?? 1,
        total,
      };
    } catch (e) {
      if (isAbortError(e)) {
        throw e;
      }
      return { items: [], hasMore: false, currentPage: params.page ?? 1, total: 0 };
    }
  }

  /** PATCH /api/events/:id/people/:personId — host rename and/or hide. */
  async patchEventPerson(
    eventId: string,
    personId: string,
    body: EventPersonPatchBody,
  ): Promise<AlbumPerson | null> {
    if (useAlbumPeopleFixtures) {
      return patchMockAlbumPerson(eventId, personId, body);
    }
    try {
      const res = await this.api.patch<EventPersonResponse>(
        eventPaths.person(eventId, personId),
        body,
        { auth: 'bearer' },
      );
      if (!res.status || !res.data) {
        return null;
      }
      return mapEventPersonApiItem(res.data);
    } catch (e) {
      if (isAbortError(e)) {
        throw e;
      }
      return null;
    }
  }

  /** POST /api/events/:id/people/:personId/merge — host moves this person into another. */
  async mergeEventPerson(
    eventId: string,
    personId: string,
    intoPersonId: string,
    photoId?: string | null,
  ): Promise<AlbumPerson | null> {
    const intoId = Number(intoPersonId);
    if (!Number.isFinite(intoId)) {
      return null;
    }
    const body: EventPersonMergeBody = { into_person_id: intoId };
    if (useAlbumPeopleFixtures) {
      return mergeMockAlbumPeople(eventId, personId, intoPersonId, photoId);
    }
    try {
      const res = await this.api.post<EventPersonResponse>(
        eventPaths.personMerge(eventId, personId),
        body,
        { auth: 'bearer' },
      );
      if (!res.status || !res.data) {
        return null;
      }
      return mapEventPersonApiItem(res.data);
    } catch (e) {
      if (isAbortError(e)) {
        throw e;
      }
      return null;
    }
  }

  /**
   * POST /api/events/:id/photos/export — host-only.
   * Server zips album photos and emails a download link (valid ~48h).
   */
  async exportEventPhotos(eventId: string, opts?: FetchOpts): Promise<boolean> {
    try {
      const res = await this.api.post<EventPhotosExportResponse>(
        eventPaths.photosExport(eventId),
        {},
        bearer(opts),
      );
      return res.status !== false;
    } catch (e) {
      if (isAbortError(e)) {
        throw e;
      }
      return false;
    }
  }

  /**
   * DELETE /api/events/:id/media/:mediaId — soft-delete (`deleted_at`).
   * Hosts: any media in the event. Guests: only media they uploaded.
   */
  async deleteEventMedia(eventId: string, mediaId: string): Promise<boolean> {
    try {
      const res = await this.api.delete<EventMediaDeleteResponse>(
        eventPaths.mediaItem(eventId, mediaId),
        { auth: 'bearer' },
      );
      return res?.status === true;
    } catch (e) {
      if (isAbortError(e)) {
        throw e;
      }
      return false;
    }
  }

  /** POST /api/events/:id/media (multipart/form-data). */
  async uploadEventMedia(
    eventId: string,
    params: EventMediaUploadParams,
  ): Promise<{ ok: boolean; path?: string; mediaId?: number }> {
    try {
      const prepared = await prepareEventMediaUploadFile(params.fileUri);
      const formData = buildEventMediaFormData({
        ...params,
        fileUri: prepared.uri,
        mimeType: prepared.mimeType,
        fileName: prepared.fileName,
      });
      const res = await this.api.postFormData<EventMediaPostResponse>(
        eventPaths.media(eventId),
        formData,
        { auth: 'bearer' },
      );
      const path = res.data?.path?.trim();
      const mediaId = res.data?.id;
      return {
        ok: Boolean(res.status && mediaId != null),
        path: path || undefined,
        mediaId,
      };
    } catch (e) {
      if (isApiRequestError(e)) {
        throw e;
      }
      return { ok: false };
    }
  }

  /**
   * Uploads photos/videos to the album.
   * POST /api/events/:id/media/batch in chunks of ≤20 files / ≤200 MB, partial success per file.
   * Falls back to one POST /media per file while the batch endpoint answers 404 (feature off).
   * Never throws for per-file problems; every input index gets an outcome.
   */
  async uploadEventMediaBatch(
    eventId: string,
    sources: EventMediaUploadSource[],
    onProgress?: (progress: { done: number; total: number }) => void,
  ): Promise<EventMediaBatchUploadResult> {
    const total = sources.length;
    const outcomes: EventMediaUploadOutcome[] = [];
    let pointsEarned = 0;
    const report = () => onProgress?.({ done: outcomes.length, total });

    const prepared: IndexedPreparedFile[] = [];
    for (let index = 0; index < sources.length; index += 1) {
      try {
        const file = await prepareEventMediaSource(sources[index], index);
        if (file.bytes != null && file.bytes > EVENT_MEDIA_MAX_FILE_BYTES) {
          outcomes.push({ index, ok: false, errorCode: 'FILE_TOO_LARGE' });
          continue;
        }
        prepared.push({ index, file });
      } catch {
        outcomes.push({ index, ok: false, errorCode: 'INVALID_FILE' });
      }
    }
    report();

    let useSingleEndpoint = false;
    let stopCode: EventMediaUploadOutcome['errorCode'] | null = null;
    let stopMessage: string | undefined;

    for (const chunk of chunkEventMediaBatch(prepared)) {
      if (stopCode) {
        chunk.forEach((entry) =>
          outcomes.push({
            index: entry.index,
            ok: false,
            errorCode: stopCode ?? 'UPLOAD_FAILED',
            ...(stopMessage ? { errorMessage: stopMessage } : {}),
          }),
        );
        continue;
      }
      if (!useSingleEndpoint) {
        try {
          const res = await this.api.postFormData<EventMediaBatchResponse>(
            eventPaths.mediaBatch(eventId),
            buildEventMediaBatchFormData(
              chunk.map(({ file }) => ({
                fileUri: file.uri,
                mimeType: file.mimeType,
                fileName: file.fileName,
              })),
            ),
            { auth: 'bearer' },
          );
          outcomes.push(...outcomesFromBatchItems(chunk, res?.data?.items));
          pointsEarned += parsePointsEarned(res?.points_earned);
          report();
          continue;
        } catch (e) {
          if (isApiRequestError(e) && e.statusCode === 404) {
            useSingleEndpoint = true;
          } else if (isApiRequestError(e) && e.statusCode === 422) {
            const code = batchRejectionCode(e.body);
            const message = batchRejectionMessage(e.body);
            chunk.forEach((entry) =>
              outcomes.push({
                index: entry.index,
                ok: false,
                errorCode: code,
                ...(message ? { errorMessage: message } : {}),
              }),
            );
            if (code === 'STORAGE_EXPIRED') {
              stopCode = code;
              stopMessage = message;
            }
            report();
            continue;
          } else {
            const code =
              isApiRequestError(e) && e.statusCode === 413 ? 'FILE_TOO_LARGE' : 'UPLOAD_FAILED';
            chunk.forEach((entry) =>
              outcomes.push({ index: entry.index, ok: false, errorCode: code }),
            );
            report();
            continue;
          }
        }
      }
      // Batch endpoint disabled on the server: one POST /media per file.
      for (const entry of chunk) {
        const single = await this.postSingleEventMedia(eventId, entry);
        outcomes.push(single.outcome);
        pointsEarned += single.points;
        report();
      }
    }

    return summarizeOutcomes(outcomes, pointsEarned);
  }

  private async postSingleEventMedia(
    eventId: string,
    entry: IndexedPreparedFile,
  ): Promise<{ outcome: EventMediaUploadOutcome; points: number }> {
    try {
      const res = await this.api.postFormData<EventMediaPostResponse>(
        eventPaths.media(eventId),
        buildEventMediaFormData({
          fileUri: entry.file.uri,
          mimeType: entry.file.mimeType,
          fileName: entry.file.fileName,
        }),
        { auth: 'bearer' },
      );
      const mediaId = res.data?.id;
      if (res.status && mediaId != null) {
        return {
          outcome: { index: entry.index, ok: true, mediaId },
          points: parsePointsEarned(res.points_earned),
        };
      }
      return { outcome: { index: entry.index, ok: false, errorCode: 'UPLOAD_FAILED' }, points: 0 };
    } catch (e) {
      if (isApiRequestError(e) && e.statusCode === 422) {
        const code = batchRejectionCode(e.body);
        const message = batchRejectionMessage(e.body);
        return {
          outcome: {
            index: entry.index,
            ok: false,
            errorCode: code === 'STORAGE_EXPIRED' ? code : 'INVALID_FILE',
            ...(message ? { errorMessage: message } : {}),
          },
          points: 0,
        };
      }
      const code =
        isApiRequestError(e) && e.statusCode === 413 ? 'FILE_TOO_LARGE' : 'UPLOAD_FAILED';
      return { outcome: { index: entry.index, ok: false, errorCode: code }, points: 0 };
    }
  }

  /** POST /api/events/:id/challenges/:challengeId/answers — guest question or photo answer. */
  async submitEventChallengeAnswer(
    eventId: string,
    challengeId: string,
    body: EventChallengeAnswerPostBody,
  ): Promise<{ points: number } | null> {
    try {
      const res = await this.api.post<EventChallengeAnswerPostResponse>(
        eventPaths.challengeAnswers(eventId, challengeId),
        body,
        { auth: 'bearer' },
      );
      if (!res.status) {
        return null;
      }
      await this.fetchEventChallenges(eventId);
      emitEventChallengesListRefresh(eventId);
      return { points: parseChallengeAnswerEarnedPoints(res.data) };
    } catch (e) {
      if (isApiRequestError(e)) {
        throw e;
      }
      return null;
    }
  }

  /** GET /api/events/:id/challenges/pending — `has_pending` for tab dot during live window. */
  async fetchEventChallengesPending(eventId: string, opts?: FetchOpts): Promise<boolean> {
    if (useMockLists) {
      return getMockEventChallengesPending(eventId);
    }
    try {
      const res = await this.api.get<EventChallengesPendingResponse>(
        eventPaths.challengesPending(eventId),
        bearer(opts),
      );
      if (!res.status || !res.data || typeof res.data.has_pending !== 'boolean') {
        return false;
      }
      return res.data.has_pending;
    } catch (e) {
      if (isAbortError(e)) {
        throw e;
      }
      return false;
    }
  }

  /** GET /api/events/:id/challenges. */
  async fetchEventChallenges(eventId: string, opts?: FetchOpts): Promise<EventChallenge[]> {
    if (useMockLists) {
      const data = getMockEventChallenges(eventId);
      cacheEventChallengeApiItems(data);
      seedEventChallengeQuizzesFromApi(data);
      const mapped = normalizeChallengesFromApi(data);
      cacheEventChallengesFromRemote(eventId, mapped);
      return mapped;
    }
    try {
      const res = await this.api.get<EventChallengesListResponse>(
        eventPaths.challenges(eventId),
        bearer(opts),
      );
      if (!res.status || !Array.isArray(res.data)) {
        return getEventChallenges(eventId);
      }
      cacheEventChallengeApiItems(res.data);
      seedEventChallengeQuizzesFromApi(res.data);
      const mapped = normalizeChallengesFromApi(res.data);
      cacheEventChallengesFromRemote(eventId, mapped);
      return mapped;
    } catch (e) {
      if (isAbortError(e)) {
        throw e;
      }
      return getEventChallenges(eventId);
    }
  }

  /**
   * POST /api/events/:id/challenges — single challenge (`type`: `question` | `open` | `picture`).
   * `question` may include `options` + `correct_option_index`; `open` omits both.
   */
  async createEventChallenge(eventId: string, body: EventChallengePostBody): Promise<boolean> {
    try {
      const res = await this.api.post<EventChallengeCreateResponse>(
        eventPaths.challenges(eventId),
        body,
        { auth: 'bearer' },
      );
      const ok = Boolean(res.status && res.data);
      if (ok) {
        await this.fetchEventChallenges(eventId);
        emitEventChallengesListRefresh(eventId);
      }
      return ok;
    } catch {
      return false;
    }
  }

  /**
   * Same endpoint as {@link createEventChallenge}, in order. Stops on first failure;
   * each successful POST still refreshes the cached challenges list.
   */
  async createEventChallengesSequential(
    eventId: string,
    bodies: EventChallengePostBody[],
  ): Promise<boolean> {
    for (const body of bodies) {
      const ok = await this.createEventChallenge(eventId, body);
      if (!ok) {
        return false;
      }
    }
    return true;
  }

  /** PUT /api/events/:id/challenges/:challengeId — update an existing challenge. */
  async updateEventChallenge(
    eventId: string,
    challengeId: string,
    body: EventChallengePutBody,
  ): Promise<boolean> {
    try {
      const res = await this.api.put<EventChallengeUpdateResponse>(
        eventPaths.challenge(eventId, challengeId),
        body,
        { auth: 'bearer' },
      );
      const ok = Boolean(res.status && res.data);
      if (ok) {
        await this.fetchEventChallenges(eventId);
        emitEventChallengesListRefresh(eventId);
      }
      return ok;
    } catch (e) {
      console.error(e);
      if (isAbortError(e)) {
        throw e;
      }
      if (isApiRequestError(e)) {
        throw e;
      }
      return false;
    }
  }

  /** DELETE /api/events/:id/challenges/:challengeId — host who created the challenge. */
  async deleteEventChallenge(eventId: string, challengeId: string): Promise<boolean> {
    try {
      const res = await this.api.delete<EventChallengeDeleteResponse>(
        eventPaths.challenge(eventId, challengeId),
        { auth: 'bearer' },
      );
      const ok = res == null || res.status !== false;
      if (!ok) {
        return false;
      }
      const next = getEventChallenges(eventId).filter((row) => row.id !== challengeId);
      cacheEventChallengesFromRemote(eventId, next);
      emitEventChallengesListRefresh(eventId);
      await this.fetchEventChallenges(eventId);
      emitEventChallengesListRefresh(eventId);
      return true;
    } catch (e) {
      if (isAbortError(e)) {
        throw e;
      }
      return false;
    }
  }

  /** GET /api/event-challenge-suggestions/questions. */
  async fetchEventChallengeQuestionSuggestions(opts?: FetchOpts): Promise<QuestionSuggestion[]> {
    try {
      const res = await this.api.get<EventChallengeQuestionSuggestionsResponse>(
        eventPaths.challengeQuestionSuggestions,
        bearer(opts),
      );
      if (!res.status || !Array.isArray(res.data)) {
        return [];
      }
      return res.data
        .map(questionSuggestionFromApiItem)
        .filter((item): item is QuestionSuggestion => item != null);
    } catch (e) {
      if (isAbortError(e)) {
        throw e;
      }
      return [];
    }
  }

  /** GET /api/event-challenge-suggestions/photos. */
  async fetchEventChallengePhotoSuggestions(
    opts?: FetchOpts,
  ): Promise<{ id: string; title: string }[]> {
    try {
      const res = await this.api.get<EventChallengePhotoSuggestionsResponse>(
        eventPaths.challengePhotoSuggestions,
        bearer(opts),
      );
      if (!res.status || !Array.isArray(res.data)) {
        return [];
      }
      return res.data
        .map((item) => ({
          id: String(item.id),
          title: item.title?.trim() ?? '',
        }))
        .filter((item) => item.title.length > 0);
    } catch (e) {
      if (isAbortError(e)) {
        throw e;
      }
      return [];
    }
  }

  /** GET /api/home/host-events — “Mis eventos” (hosted). */
  async getHostEvents(opts?: FetchOpts): Promise<DomainEvent[]> {
    if (useMockLists) {
      return getMockHostEvents();
    }
    const res = await this.api.get<HomeEventsListResponse>(homePaths.hostEvents, bearer(opts));
    return parseHomeEventsBody(res);
  }

  /** GET /api/home/guest-events — “Planes” (guest). */
  async getGuestEvents(opts?: FetchOpts): Promise<DomainEvent[]> {
    if (useMockLists) {
      return getMockGuestEvents();
    }
    const res = await this.api.get<HomeEventsListResponse>(homePaths.guestEvents, bearer(opts));
    return parseHomeEventsBody(res);
  }

  /** GET /api/home/banners — top slider (host/guest events, deduped; includes `no_event` fallback). */
  async getHomeBanners(opts?: FetchOpts): Promise<HomeBannerItem[]> {
    if (useMockLists) {
      return getMockHomeBanners();
    }
    const res = await this.api.get<HomeBannersListResponse>(homePaths.banners, bearer(opts));
    return parseHomeBannersBody(res);
  }

  /** PATCH /api/events/:id — hosts only; at least one field required. */
  async updateEvent(
    eventId: string,
    body: EventUpdatePatchBody,
    opts?: FetchOpts,
  ): Promise<DomainEvent | null> {
    const compact = compactEventUpdateBody(body);
    if (!compact) {
      return null;
    }
    if (useMockLists) {
      const event = getMockUpdatedEvent(eventId, compact);
      if (event) {
        upsertCachedHomeEvent(event);
      }
      return event;
    }
    const res = await this.api.patch<EventDetailApiResponse>(
      eventPaths.detail(eventId),
      compact,
      bearer(opts),
    );
    if (!res.status || !res.data) {
      return null;
    }
    const event = mapEventDetailDataToDomain(res.data);
    upsertCachedHomeEvent(event);
    return event;
  }

  /** Uploads a local cover, then PATCH /api/events/:id with the remote `cover_image` URL. */
  async updateEventCover(
    eventId: string,
    fileUri: string,
    opts?: FetchOpts,
  ): Promise<DomainEvent | null> {
    const trimmed = fileUri.trim();
    if (!trimmed) {
      return null;
    }
    if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
      return this.updateEvent(eventId, { cover_image: trimmed }, opts);
    }
    if (useMockLists) {
      const event = getMockUpdatedEvent(eventId, { cover_image: trimmed });
      if (event) {
        upsertCachedHomeEvent(event);
      }
      return event;
    }
    const uploaded = await this.uploadEventMedia(eventId, { fileUri: trimmed });
    if (!uploaded.ok || !uploaded.path) {
      return null;
    }
    return this.updateEvent(eventId, { cover_image: resolveApiAssetUrl(uploaded.path) }, opts);
  }

  /**
   * POST /api/events/:id/hosts — add a co-host by email.
   * `added` when that email already has an account; `pending` until one is created.
   * Repeating the call returns the current state.
   */
  async inviteEventHost(
    eventId: string,
    input: { email: string; name: string },
    opts?: FetchOpts,
  ): Promise<InvitedEventHost | null> {
    const email = input.email.trim().toLowerCase();
    const name = input.name.trim();
    if (!email || !name) {
      return null;
    }
    if (useMockLists) {
      const event = getMockInvitedHost(eventId, email, name);
      if (!event) {
        return null;
      }
      upsertCachedHomeEvent(event);
      const host = event.hosts?.find((item) => item.email?.toLowerCase() === email);
      return host ? { outcome: 'pending', host } : null;
    }
    const body: EventHostInvitePostBody = { email, name };
    const res = await this.api.post<EventHostInvitePostResponse>(
      eventPaths.hosts(eventId),
      body,
      bearer(opts),
    );
    if (!res.status) {
      throw new Error(typeof res.error === 'string' ? res.error.trim() : '');
    }
    return mapInvitedEventHost(res.data);
  }

  /**
   * DELETE /api/events/:id/hosts/:hostId — remove a confirmed host.
   * `hostId` = hosts list / invite response `id` (row id), not `user_id`.
   */
  async removeEventHost(
    eventId: string,
    hostId: string,
    opts?: FetchOpts,
  ): Promise<DomainEvent | null> {
    const id = hostId.trim();
    if (!id) {
      return null;
    }
    if (useMockLists) {
      const event = getMockRemovedHost(eventId, id);
      if (event) {
        upsertCachedHomeEvent(event);
      }
      return event;
    }
    const res = await this.api.delete<EventHostDeleteResponse>(
      eventPaths.host(eventId, id),
      bearer(opts),
    );
    if (res?.status === false) {
      return null;
    }
    if (res?.data) {
      const event = mapEventDetailDataToDomain(res.data);
      upsertCachedHomeEvent(event);
      return event;
    }
    // 200 with empty body — refresh detail; caller also strips the host locally.
    const remote = await this.fetchRemoteEventDetail(eventId, opts);
    if (remote) {
      return remote;
    }
    return this.getLocalEventById(eventId);
  }

  /**
   * DELETE /api/events/:id/hosts/invitations?email= — cancel a pending invite (no Recap account).
   * Returns remaining invitations (often empty).
   */
  async cancelPendingHostInvitation(
    eventId: string,
    email: string,
    opts?: FetchOpts,
  ): Promise<unknown[]> {
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) {
      return [];
    }
    if (useMockLists) {
      return [];
    }
    const res = await this.api.delete<EventHostInvitationsDeleteResponse>(
      eventPaths.hostInvitations(eventId, normalizedEmail),
      bearer(opts),
    );
    if (!res.status) {
      throw new Error(typeof res.error === 'string' ? res.error.trim() : '');
    }
    return Array.isArray(res.data) ? res.data : [];
  }

  /**
   * POST /api/events — creator is owner (anfitrión).
   * `creatorUserId` stamps `ownerUserId` when the create payload omits `user_id`,
   * so detail edit gates work immediately after create.
   */
  async createEvent(
    body: EventCreatePostBody,
    opts?: FetchOpts & { creatorUserId?: string },
  ): Promise<DomainEvent | null> {
    const creatorUserId = opts?.creatorUserId?.trim();
    const fetchOpts: FetchOpts | undefined =
      opts == null ? undefined : { auth: opts.auth, signal: opts.signal };
    if (useMockLists) {
      const event = stampCreatedEventOwner(getMockCreatedEvent(body), creatorUserId);
      rememberPrefetchedEventDetail(event);
      upsertCachedHomeEvent(event);
      return event;
    }
    const res = await this.api.post<EventDetailApiResponse>(
      eventPaths.create,
      body,
      bearer(fetchOpts),
    );
    if (!res.status || !res.data) {
      return null;
    }
    const event = stampCreatedEventOwner(mapEventDetailDataToDomain(res.data), creatorUserId);
    rememberPrefetchedEventDetail(event);
    upsertCachedHomeEvent(event);
    return event;
  }

  /** POST /api/events/join — returns event id when join succeeds (201). */
  async joinEventByInvitationCode(code: string, opts?: FetchOpts): Promise<string | null> {
    if (useMockLists) {
      return getMockEventIdForInvitationCode(code);
    }
    const body: EventJoinPostBody = { invitation_code: code.trim().toUpperCase() };
    const res = await this.api.post<EventJoinPostResponse>(eventPaths.join, body, bearer(opts));
    if (!res.status || res.data?.event_id == null) {
      return null;
    }
    return String(res.data.event_id);
  }

  /** GET /api/integrations/sinenvolturas/events — soonest upcoming host events. */
  async listSinEnvolturasEvents(opts?: FetchOpts): Promise<SinEnvolturasHostEvent[]> {
    if (useMockLists) {
      return [];
    }
    const res = await this.api.get<SinEnvolturasEventsListResponse>(
      integrationPaths.sinEnvolturasEvents,
      bearer(opts),
    );
    if (!res.status || !res.data || !Array.isArray(res.data.events)) {
      throw new Error(typeof res.error === 'string' ? res.error.trim() : '');
    }
    const events = res.data.events
      .map(mapSinEnvolturasEvent)
      .filter((event): event is SinEnvolturasHostEvent => event != null);
    return sortSinEnvolturasEventsSoonest(events);
  }

  /**
   * POST /api/integrations/sinenvolturas/events/:id/import.
   * Returns the created Recap event (same payload as GET /api/events/:id).
   */
  async importSinEnvolturasEvent(
    sinEnvolturasEventId: string,
    opts?: FetchOpts,
  ): Promise<DomainEvent | null> {
    const id = sinEnvolturasEventId.trim();
    if (!id) {
      return null;
    }
    if (useMockLists) {
      return null;
    }
    const res = await this.api.post<SinEnvolturasImportResponse>(
      integrationPaths.sinEnvolturasEventImport(id),
      {},
      bearer(opts),
    );
    if (!res.status || res.data?.id == null || res.data.id <= 0) {
      throw new Error(typeof res.error === 'string' ? res.error.trim() : '');
    }
    const event = mapEventDetailDataToDomain(res.data);
    rememberPrefetchedEventDetail(event);
    return event;
  }
}
