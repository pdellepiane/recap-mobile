import { Directory, File, Paths } from 'expo-file-system';

/**
 * Dev-only mirror of every event we hand off to Mixpanel.
 *
 * Goal: let us *trust* that analytics fire without opening the Mixpanel dashboard.
 * On each tracked event (only when `__DEV__`) we:
 *   1. Print a compact, greppable line to the Metro terminal (`📊 [MIXPANEL] …`).
 *   2. Append a full JSON record to a local file (`analytics-logs/mixpanel-events.jsonl`)
 *      with the event name, who fired it, and the exact date/hour/minute/second.
 *
 * The file lives in the app document directory. Its URI is printed once on the first
 * event so it can be opened from the simulator/device.
 *
 * This module is a no-op in production builds.
 */

const LOG_DIR_NAME = 'analytics-logs';
const LOG_FILE_NAME = 'mixpanel-events.jsonl';
const CONSOLE_PREFIX = '📊 [MIXPANEL]';

let eventCounter = 0;
let cachedFile: File | null = null;
let fileInitFailed = false;
let announcedPath = false;

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

/** Local calendar parts (día / hora / minuto / segundo) for a given date. */
function localParts(date: Date): { date: string; time: string } {
  const day = `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
  const time = `${pad2(date.getHours())}:${pad2(date.getMinutes())}:${pad2(date.getSeconds())}`;
  return { date: day, time };
}

function ensureLogFile(): File | null {
  if (!__DEV__ || fileInitFailed) {
    return null;
  }
  if (cachedFile) {
    return cachedFile;
  }
  try {
    const dir = new Directory(Paths.document, LOG_DIR_NAME);
    if (!dir.exists) {
      dir.create({ intermediates: true });
    }
    const file = new File(dir, LOG_FILE_NAME);
    if (!file.exists) {
      file.create();
    }
    cachedFile = file;
    if (!announcedPath) {
      announcedPath = true;
      // eslint-disable-next-line no-console
      console.log(`${CONSOLE_PREFIX} log file → ${file.uri}`);
    }
    return file;
  } catch (error) {
    fileInitFailed = true;
    // eslint-disable-next-line no-console
    console.warn(`${CONSOLE_PREFIX} could not open log file`, error);
    return null;
  }
}

/** Appends a single line to the JSONL log using a file handle (no full rewrite). */
function appendLine(line: string): void {
  const file = ensureLogFile();
  if (!file) {
    return;
  }
  try {
    const bytes = new TextEncoder().encode(line);
    const handle = file.open();
    try {
      handle.offset = file.size;
      handle.writeBytes(bytes);
    } finally {
      handle.close();
    }
  } catch {
    // Fallback: read + rewrite (slower, but robust if handles are unavailable).
    try {
      const existing = file.exists ? file.textSync() : '';
      file.write(existing + line);
    } catch (error) {
      fileInitFailed = true;
      // eslint-disable-next-line no-console
      console.warn(`${CONSOLE_PREFIX} could not append to log file`, error);
    }
  }
}

function readString(props: Record<string, unknown>, key: string): string | undefined {
  const value = props[key];
  return typeof value === 'string' && value.trim().length > 0 ? value : undefined;
}

/**
 * Records one Mixpanel event to the dev console and local file. No-op in production.
 * `eventName` is the raw Mixpanel event; `properties` is the enriched payload we send.
 */
export function logMixpanelEvent(eventName: string, properties?: Record<string, unknown>): void {
  if (!__DEV__) {
    return;
  }

  const props = properties ?? {};
  const now = new Date();
  const whenIso = readString(props, 'when') ?? now.toISOString();
  const stamp = new Date(whenIso);
  const safeStamp = Number.isNaN(stamp.getTime()) ? now : stamp;
  const { date, time } = localParts(safeStamp);

  eventCounter += 1;

  const who = readString(props, 'who_user_id') ?? readString(props, 'whoUserId') ?? 'anonymous';
  const authenticated = props.who_authenticated ?? props.whoAuthenticated ?? false;
  // Human-readable label: the semantic action/screen behind the Mixpanel envelope event.
  const label =
    readString(props, 'action') ?? readString(props, 'what') ?? readString(props, 'route_path');

  const record = {
    n: eventCounter,
    event: eventName,
    label: label ?? null,
    who,
    authenticated,
    timestamp: whenIso,
    date,
    time,
    properties: props,
  };

  // eslint-disable-next-line no-console
  console.log(
    `${CONSOLE_PREFIX} #${eventCounter} ${eventName}` +
      `${label ? ` (${label})` : ''} | who=${who} | ${date} ${time}`,
    props,
  );

  appendLine(`${JSON.stringify(record)}\n`);
}

/** Absolute URI of the dev log file (or null if it hasn't been created / not in dev). */
export function getAnalyticsLogFileUri(): string | null {
  return ensureLogFile()?.uri ?? null;
}

/** Clears the dev log file. Useful before a fresh QA pass. */
export function clearAnalyticsLog(): void {
  if (!__DEV__) {
    return;
  }
  const file = ensureLogFile();
  if (!file) {
    return;
  }
  try {
    file.write('');
    eventCounter = 0;
  } catch {
    // best-effort
  }
}
