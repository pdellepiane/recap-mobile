import { ImageSkeleton } from './ImageSkeleton';
import {
  Image as ExpoImage,
  type ImageErrorEventData,
  type ImageLoadEventData,
  type ImageProps,
} from 'expo-image';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';

function uriFromSource(source: ImageProps['source']): string | null {
  if (!source || typeof source === 'number') {
    return null;
  }
  if (typeof source === 'string') {
    const uri = source.trim();
    return uri.length > 0 ? uri : null;
  }
  if (Array.isArray(source)) {
    for (const item of source) {
      const uri = uriFromSource(item);
      if (uri) {
        return uri;
      }
    }
    return null;
  }
  if (typeof source === 'object' && 'uri' in source && typeof source.uri === 'string') {
    const uri = source.uri.trim();
    return uri.length > 0 ? uri : null;
  }
  return null;
}

/** expo-image with a skeleton until a remote or file URI has loaded. Bundled assets render as-is. */
export function AppImage({ style, source, onLoad, onError, ...rest }: ImageProps) {
  const uri = uriFromSource(source);
  const [loadedUri, setLoadedUri] = useState<string | null>(null);
  const showSkeleton = uri != null && loadedUri !== uri;

  const handleLoad = useCallback(
    (event: ImageLoadEventData) => {
      if (uri) {
        setLoadedUri(uri);
      }
      onLoad?.(event);
    },
    [onLoad, uri],
  );

  const handleError = useCallback(
    (event: ImageErrorEventData) => {
      if (uri) {
        setLoadedUri(uri);
      }
      onError?.(event);
    },
    [onError, uri],
  );

  if (!uri) {
    return (
      <ExpoImage
        source={source}
        style={style}
        onLoad={handleLoad}
        onError={handleError}
        {...rest}
      />
    );
  }

  return (
    <View style={[style, styles.frame]}>
      {showSkeleton ? <ImageSkeleton /> : null}
      <ExpoImage
        source={source}
        style={StyleSheet.absoluteFill}
        onLoad={handleLoad}
        onError={handleError}
        {...rest}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    overflow: 'hidden',
  },
});
