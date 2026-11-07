import { FinishedChallengePhotoTile } from '../components/finished/FinishedChallengePhotoTile';
import { FinishedChallengePromptCard } from '../components/finished/FinishedChallengePromptCard';
import { useFinishedChallengePhotoScreen } from '../hooks/useFinishedChallengePhotoScreen';
import { useTranslation } from '@/src/i18n';
import { BackButton, ScreenLoading, ScreenNotFoundFallback, colors } from '@/src/ui';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const H_PADDING = 24;
const GAP = 10;

type Props = {
  eventId: string;
  challengeId: string;
  challengeNumber: number;
};

export function FinishedChallengePhotoScreenPage({ eventId, challengeId, challengeNumber }: Props) {
  const { t } = useTranslation();
  const { width } = useWindowDimensions();
  const tileSize = Math.floor((width - H_PADDING * 2 - GAP) / 2);
  const screen = useFinishedChallengePhotoScreen({ eventId, challengeId, challengeNumber });

  if (screen.loading) {
    return <ScreenLoading />;
  }

  if (!screen.result) {
    return (
      <ScreenNotFoundFallback
        title={t('challenges.finishedUnavailable')}
        onBackPress={screen.onBack}
      />
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <BackButton accessibilityLabel={t('common.back')} style={styles.back} />
        <FinishedChallengePromptCard
          tone="photo"
          kicker={t('challenges.finishedPhotoKicker')}
          question={screen.result.question}
        />
        <View style={styles.grid}>
          {screen.result.photos.map((photo) => (
            <FinishedChallengePhotoTile
              key={photo.id}
              photo={photo}
              size={tileSize}
              onPress={() => screen.onOpenPhoto(photo.id)}
            />
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: H_PADDING,
    paddingBottom: 32,
  },
  back: {
    marginBottom: 8,
  },
  grid: {
    marginTop: 22,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: GAP,
  },
});
