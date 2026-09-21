import { StatusBar, StyleSheet, useWindowDimensions, View } from 'react-native';

/** Black frame while recap slides load — matches the viewer so the modal never flashes gray. */
export function EventRecapLoading() {
  const { width, height } = useWindowDimensions();

  return (
    <View style={[styles.root, { width, height }]}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      <View style={styles.dimmer} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  dimmer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#000',
  },
});
