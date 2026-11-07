import type { EventMediaApiItem } from './eventMedia';

/** GET /api/events/:id/challenges/:challengeId/results — one option's vote share. */
export type EventChallengeResultsOptionApi = {
  id: number;
  option: string;
  position: number;
  votes: number;
  percentage: number;
  /** `null` when the question has no correct answer. */
  is_correct: boolean | null;
};

export type EventChallengeResultsRespondentApi = {
  type: string;
  id: number;
  name: string;
};

/** One submission. Hosts receive these; guests receive `answers: null`. */
export type EventChallengeResultsAnswerApi = {
  id: number;
  respondent: EventChallengeResultsRespondentApi | null;
  event_challenge_option_id: number | null;
  text_answer: string | null;
  points: number;
  media: EventMediaApiItem[] | null;
  is_mine: boolean;
  created_at: string;
};

export type EventChallengeResultsAnswersPageApi = {
  items: EventChallengeResultsAnswerApi[];
  total: number;
  per_page: number;
  current_page: number;
  has_more: boolean;
};

export type EventChallengeResultsData = {
  challenge: {
    id: number;
    type: string;
    title: string;
    question: string;
    points: number;
    position: number;
    is_active: boolean;
  };
  summary: {
    total_answers: number;
    responding_guests: number;
    total_guests: number;
    participation_rate: number;
  };
  options: EventChallengeResultsOptionApi[] | null;
  /** Paginated, newest first. `null` for guests on question challenges. */
  answers: EventChallengeResultsAnswersPageApi | null;
};

export type EventChallengeResultsResponse = {
  data: EventChallengeResultsData;
  status: boolean;
  errors: unknown;
  error: string | null;
};
