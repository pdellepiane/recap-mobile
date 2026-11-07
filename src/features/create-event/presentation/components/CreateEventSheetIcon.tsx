import { images } from '@/src/assets/images';
import { colors } from '@/src/ui';
import { Image, StyleSheet, View } from 'react-native';

type Tone = 'join' | 'create';

type Props = {
  tone: Tone;
};

export function CreateEventSheetIcon({ tone }: Props) {
  return (
    <View style={[styles.iconTile, tone === 'join' ? styles.joinIcon : styles.createIcon]}>
      <Image
        source={tone === 'join' ? images.home.joinEvent : images.home.createEvent}
        style={styles.icon}
        resizeMode="contain"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  iconTile: {
    width: 120,
    height: 120,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  joinIcon: {
    backgroundColor: colors.createEvent.haveIcon,
  },
  createIcon: {
    backgroundColor: colors.createEvent.newIcon,
  },
  icon: {
    width: 80,
    height: 80,
  },
});
