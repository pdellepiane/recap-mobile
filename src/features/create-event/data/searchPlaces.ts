import type { CreateEventPlace } from './createEventDraft';

const API_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY?.trim() ?? '';

/** Barranco, Lima — shown until a place is chosen. */
export const CREATE_EVENT_DEFAULT_MAP = {
  latitude: -12.141,
  longitude: -77.021,
};

export type PlaceSuggestion = {
  placeId: string;
  primaryText: string;
  secondaryText: string;
};

type AutocompleteResponse = {
  status?: string;
  error_message?: string;
  predictions?: {
    place_id?: string;
    description?: string;
    structured_formatting?: { main_text?: string; secondary_text?: string };
  }[];
};

type AddressComponent = {
  long_name?: string;
  short_name?: string;
  types?: string[];
};

type DetailsResponse = {
  status?: string;
  error_message?: string;
  result?: {
    name?: string;
    formatted_address?: string;
    geometry?: { location?: { lat?: number; lng?: number } };
    address_components?: AddressComponent[];
    types?: string[];
  };
};

const GENERIC_PLACE_TYPES = new Set([
  'administrative_area_level_1',
  'administrative_area_level_2',
  'administrative_area_level_3',
  'administrative_area_level_4',
  'administrative_area_level_5',
  'archipelago',
  'colloquial_area',
  'continent',
  'country',
  'establishment',
  'floor',
  'geocode',
  'intersection',
  'landmark',
  'locality',
  'natural_feature',
  'neighborhood',
  'plus_code',
  'point_of_interest',
  'political',
  'postal_code',
  'postal_code_prefix',
  'postal_code_suffix',
  'postal_town',
  'premise',
  'room',
  'route',
  'street_address',
  'street_number',
  'sublocality',
  'sublocality_level_1',
  'sublocality_level_2',
  'sublocality_level_3',
  'sublocality_level_4',
  'sublocality_level_5',
  'subpremise',
]);

const GOOGLE_TYPE_TO_EVENT_TYPE: Record<string, string> = {
  wedding_venue: 'wedding',
};

/** Picks a Recap `type` from Google Place `types` (most specific first). */
export function eventTypeFromGooglePlaceTypes(types: string[] | undefined): string | null {
  const list = (types ?? []).map((item) => item.trim()).filter((item) => item.length > 0);
  const specific = list.find((item) => !GENERIC_PLACE_TYPES.has(item));
  const raw = specific ?? list[0];
  if (!raw) {
    return null;
  }
  return GOOGLE_TYPE_TO_EVENT_TYPE[raw] ?? raw;
}

function cityAndCountryFromComponents(components: AddressComponent[] | undefined): {
  city: string | null;
  countryCode: string | null;
} {
  const list = components ?? [];
  const country = list.find((item) => item.types?.includes('country'));
  const countryCode = country?.short_name?.trim().toUpperCase() || null;
  const cityTypes = [
    'locality',
    'administrative_area_level_2',
    'administrative_area_level_1',
    'sublocality',
    'sublocality_level_1',
  ];
  let city: string | null = null;
  for (const type of cityTypes) {
    const match = list.find((item) => item.types?.includes(type));
    const name = match?.long_name?.trim();
    if (name) {
      city = name;
      break;
    }
  }
  return { city, countryCode };
}

function mapsKey(): string {
  return API_KEY;
}

/**
 * Groups autocomplete keystrokes with the details call that ends them, so
 * Google bills one session instead of every request.
 */
let sessionToken: string | null = null;

function currentSessionToken(): string {
  if (!sessionToken) {
    sessionToken = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`;
  }
  return sessionToken;
}

function endSession(): string | null {
  const token = sessionToken;
  sessionToken = null;
  return token;
}

/** Places returns HTTP 200 with a non-OK status for key/quota problems. */
function warnOnPlacesError(
  endpoint: string,
  body: { status?: string; error_message?: string } | null,
) {
  const status = body?.status;
  if (__DEV__ && status && status !== 'OK' && status !== 'ZERO_RESULTS') {
    console.warn(`[places] ${endpoint} ${status}: ${body?.error_message ?? ''}`);
  }
}

async function fetchJson<T>(url: string): Promise<T | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) {
      return null;
    }
    return (await response.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function searchPlaceSuggestions(
  input: string,
  language: string,
): Promise<PlaceSuggestion[]> {
  const query = input.trim();
  if (query.length < 2) {
    return [];
  }
  const key = mapsKey();
  if (!key) {
    return [];
  }

  const url =
    'https://maps.googleapis.com/maps/api/place/autocomplete/json' +
    `?input=${encodeURIComponent(query)}` +
    `&language=${encodeURIComponent(language)}` +
    `&sessiontoken=${currentSessionToken()}` +
    `&key=${encodeURIComponent(key)}`;
  const body = await fetchJson<AutocompleteResponse>(url);
  warnOnPlacesError('autocomplete', body);
  return (body?.predictions ?? [])
    .map((item) => ({
      placeId: item.place_id?.trim() ?? '',
      primaryText: item.structured_formatting?.main_text?.trim() || item.description?.trim() || '',
      secondaryText: item.structured_formatting?.secondary_text?.trim() ?? '',
    }))
    .filter((item) => item.placeId.length > 0 && item.primaryText.length > 0);
}

export async function fetchPlaceDetails(
  placeId: string,
  language: string,
): Promise<CreateEventPlace | null> {
  const id = placeId.trim();
  const key = mapsKey();
  if (!key || !id) {
    return null;
  }

  const token = endSession();
  const url =
    'https://maps.googleapis.com/maps/api/place/details/json' +
    `?place_id=${encodeURIComponent(id)}` +
    '&fields=name,formatted_address,geometry,address_components,types' +
    `&language=${encodeURIComponent(language)}` +
    (token ? `&sessiontoken=${token}` : '') +
    `&key=${encodeURIComponent(key)}`;
  const body = await fetchJson<DetailsResponse>(url);
  warnOnPlacesError('details', body);
  const result = body?.result;
  const latitude = result?.geometry?.location?.lat;
  const longitude = result?.geometry?.location?.lng;
  const label = result?.formatted_address?.trim() || result?.name?.trim() || '';
  if (!label || typeof latitude !== 'number' || typeof longitude !== 'number') {
    return null;
  }

  const { city, countryCode } = cityAndCountryFromComponents(result?.address_components);
  return {
    label,
    placeId: id,
    latitude,
    longitude,
    city,
    countryCode,
    type: eventTypeFromGooglePlaceTypes(result?.types),
  };
}

/** Google Static Maps image. Null when the API key is not set. */
export function staticMapImageUrl(latitude: number, longitude: number): string | null {
  const key = mapsKey();
  if (!key) {
    return null;
  }
  return (
    'https://maps.googleapis.com/maps/api/staticmap' +
    `?center=${latitude},${longitude}` +
    '&zoom=15&size=640x400&scale=2&maptype=roadmap' +
    `&key=${encodeURIComponent(key)}`
  );
}
