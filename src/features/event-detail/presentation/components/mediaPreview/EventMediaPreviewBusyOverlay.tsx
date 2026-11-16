import { EventDetailCameraUploadOverlay } from '../camera/EventDetailCameraUploadOverlay';
import { StyleSheet, View } from 'react-native';

type Props = {
  /** Blurred backdrop (first picked photo); omitted for video-only uploads. */
  photoUri?: string;
  /** "Recortando video 1 de 2…" / "Subiendo 3 archivos…". */
  label: string;
};

/** Full-screen scrim + spinner while videos are cut and files upload; blocks touches. */
export function EventMediaPreviewBusyOverlay({ photoUri, label }: Props) {
  return (
    <View style={styles.root}>
      <EventDetailCameraUploadOverlay photoUri={photoUri} uploadingLabel={label} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 10,
  },
});
