import { colors } from '@/src/ui';
import { useEffect, useState } from 'react';
import { getColors, type ImageColorsResult } from 'react-native-image-colors';

const FALLBACK: [string, string] = [colors.background.primary, colors.background.secondary];
const paletteCache = new Map<string, [string, string]>();

function parseHex(hex: string): { r: number; g: number; b: number } | null {
  const raw = hex.replace('#', '').trim();
  if (raw.length === 3) {
    return {
      r: parseInt(raw[0] + raw[0], 16),
      g: parseInt(raw[1] + raw[1], 16),
      b: parseInt(raw[2] + raw[2], 16),
    };
  }
  if (raw.length === 6 || raw.length === 8) {
    return {
      r: parseInt(raw.slice(0, 2), 16),
      g: parseInt(raw.slice(2, 4), 16),
      b: parseInt(raw.slice(4, 6), 16),
    };
  }
  return null;
}

function mixTowardBlack(hex: string, amount: number): string {
  const rgb = parseHex(hex);
  if (!rgb) {
    return hex;
  }
  const k = 1 - amount;
  return `rgb(${Math.round(rgb.r * k)}, ${Math.round(rgb.g * k)}, ${Math.round(rgb.b * k)})`;
}

function withAlpha(color: string, alpha: number): string {
  const hexRgb = parseHex(color);
  if (hexRgb) {
    return `rgba(${hexRgb.r}, ${hexRgb.g}, ${hexRgb.b}, ${alpha})`;
  }
  const rgbMatch = color.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
  if (rgbMatch) {
    return `rgba(${rgbMatch[1]}, ${rgbMatch[2]}, ${rgbMatch[3]}, ${alpha})`;
  }
  return color;
}

function pairFromResult(result: ImageColorsResult): [string, string] {
  if (result.platform === 'ios') {
    return [result.background, result.background];
  }
  const top = result.darkMuted || result.darkVibrant || result.dominant;
  const bottom =
    result.platform === 'android' ? result.average || result.dominant : result.dominant;
  return [top, bottom || top];
}

function toScrimPair(result: ImageColorsResult): [string, string] {
  const [top, bottom] = pairFromResult(result);
  return [
    withAlpha(mixTowardBlack(top, 0.28), 0.52),
    withAlpha(mixTowardBlack(bottom, 0.38), 0.64),
  ];
}

function extractPalette(imageUrl: string): Promise<[string, string]> {
  const cached = paletteCache.get(imageUrl);
  if (cached) {
    return Promise.resolve(cached);
  }
  return getColors(imageUrl, {
    fallback: FALLBACK[0],
    cache: true,
    key: imageUrl,
    quality: 'low',
  }).then((result) => {
    const next = toScrimPair(result);
    paletteCache.set(imageUrl, next);
    return next;
  });
}

/** Warm the palette cache so slide changes do not flash the fallback scrim. */
export function prefetchRecapPhotoPalette(imageUrl: string): void {
  if (!imageUrl || paletteCache.has(imageUrl)) {
    return;
  }
  void extractPalette(imageUrl).catch(() => {
    // Native sampling can fail for a single URL; the viewer falls back.
  });
}

/**
 * Average / dominant colors for the recap backdrop, cached per photo URL.
 */
export function useRecapPhotoPalette(imageUrl?: string): [string, string] {
  const [palette, setPalette] = useState<[string, string]>(
    () => (imageUrl ? paletteCache.get(imageUrl) : undefined) ?? FALLBACK,
  );

  useEffect(() => {
    if (!imageUrl) {
      setPalette(FALLBACK);
      return undefined;
    }
    const cached = paletteCache.get(imageUrl);
    if (cached) {
      setPalette(cached);
      return undefined;
    }
    let cancelled = false;
    void extractPalette(imageUrl)
      .then((next) => {
        if (!cancelled) {
          setPalette(next);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setPalette(FALLBACK);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [imageUrl]);

  return palette;
}
