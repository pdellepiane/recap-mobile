import { clipPaths } from '@/src/core/api/paths';
import type { ClipMergeResponse } from '@/src/core/api/types';
import type { FetchOpts } from '@/src/core/http/FetchOpts';
import type { HttpClient } from '@/src/core/http/HttpClient';

/** Authenticated clip endpoints (merge anonymous App Clip guest into user account). */
export class ClipRepository {
  constructor(private readonly http: HttpClient) {}

  /** POST /api/clip/merge */
  mergeClipSession(clipToken: string, opts?: FetchOpts): Promise<ClipMergeResponse> {
    const token = clipToken.trim();
    if (!token) {
      throw new Error('Missing clip token');
    }
    return this.http.post<ClipMergeResponse>(
      clipPaths.merge,
      { clip_token: token },
      { auth: 'bearer', ...opts },
    );
  }
}
