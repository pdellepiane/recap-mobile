import type { EventMediaApiItem } from './eventMedia';
import type { EventRankingApiItem } from './eventRanking';

export type EventRecapSettingsApi = {
  gallery: boolean;
  top_photos: boolean;
  challenges: boolean;
  ranking: boolean;
};

export type EventRecapChallengeOptionApi = {
  id: number;
  option: string;
  total_answers: number;
};

export type EventRecapChallengeCorrectOptionApi = {
  id: number;
  option: string;
};

export type EventRecapChallengeClosedWithAnswerApi = {
  id: number;
  title: string;
  question: string;
  options: EventRecapChallengeOptionApi[];
  correct_option: EventRecapChallengeCorrectOptionApi;
  total_correct: number;
  total_wrong: number;
};

export type EventRecapChallengeClosedNoAnswerApi = {
  id: number;
  title: string;
  question: string;
  options: EventRecapChallengeOptionApi[];
};

export type EventRecapChallengePhotoApi = {
  id: number;
  title: string;
  question: string;
  top_photos: EventMediaApiItem[] | null;
};

export type EventRecapChallengeOpenAnswerApi = {
  text: string;
  total_answers: number;
};

export type EventRecapChallengeOpenApi = {
  id: number;
  title: string;
  question: string;
  answers: EventRecapChallengeOpenAnswerApi[];
};

export type EventRecapChallengesApi = {
  closed_with_answer?: EventRecapChallengeClosedWithAnswerApi[] | null;
  closed_no_answer?: EventRecapChallengeClosedNoAnswerApi[] | null;
  photo?: EventRecapChallengePhotoApi[] | null;
  open?: EventRecapChallengeOpenApi[] | null;
};

export type EventRecapApiData = {
  settings?: Partial<EventRecapSettingsApi> | null;
  /** Highlight photos (most-liked, chronological). First item is gallery story slide 1. */
  gallery?: EventMediaApiItem[] | EventMediaApiItem | null;
  /** Top most-liked photos. First item is top-photos story slide 1. */
  top_photos?: EventMediaApiItem[] | EventMediaApiItem | null;
  challenges?: EventRecapChallengesApi | null;
  /** Top guests. First item is ranking story slide 1. */
  ranking?: EventRankingApiItem[] | EventRankingApiItem | null;
};

export type EventRecapGetResponse = {
  data: EventRecapApiData;
  status: boolean;
  errors: unknown;
  error: string | null;
};

export type EventRecapSettingsPatchBody = EventRecapSettingsApi;

export type EventRecapSettingsPatchResponse = {
  data: EventRecapSettingsApi;
  status: boolean;
  errors: unknown;
  error: string | null;
};
