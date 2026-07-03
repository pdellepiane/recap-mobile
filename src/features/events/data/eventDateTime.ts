const SQL_DATETIME_RE = /^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?)$/;

/**
 * Normalizes API `datetime` for consistent parsing.
 *
 * Home lists often return SQL-style UTC without a zone (`2026-07-03 02:56:00`);
 * detail returns ISO with offset (`2026-07-03T02:56:00+00:00`). `Date.parse` treats
 * the former as local time, which flips {@link getEventType} and calendar buckets.
 */
export function normalizeEventApiDateTime(raw: string | null | undefined): string {
  const trimmed = raw?.trim() ?? '';
  if (!trimmed) {
    return '';
  }
  if (trimmed.includes('T') || /(?:Z|[+-]\d{2}:\d{2})$/i.test(trimmed)) {
    return trimmed;
  }
  const sql = SQL_DATETIME_RE.exec(trimmed);
  if (sql) {
    return `${sql[1]}T${sql[2]}Z`;
  }
  return trimmed;
}

/** Parses normalized API datetime to epoch ms, or `null` when invalid/empty. */
export function parseEventApiDateMs(raw: string | null | undefined): number | null {
  const normalized = normalizeEventApiDateTime(raw);
  if (!normalized) {
    return null;
  }
  const ms = Date.parse(normalized);
  return Number.isNaN(ms) ? null : ms;
}
