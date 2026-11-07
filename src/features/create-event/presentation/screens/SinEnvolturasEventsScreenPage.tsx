import { CreateEventScreen } from '../components/CreateEventScreen';
import { SinEnvolturasEventCard } from '../components/SinEnvolturasEventCard';
import { useSinEnvolturasEventsScreen } from '../hooks/useSinEnvolturasEventsScreen';
import { useTranslation } from '@/src/i18n';
import { AppRefreshControl, Button, ScreenLoading, colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { StyleSheet, Text, View } from 'react-native';

export function SinEnvolturasEventsScreenPage() {
  const { t } = useTranslation();
  const screen = useSinEnvolturasEventsScreen();

  if (screen.loading && screen.events.length === 0) {
    return <ScreenLoading />;
  }

  return (
    <CreateEventScreen
      scroll
      title={t('createEvent.sinEnvolturasTitle')}
      refreshControl={
        <AppRefreshControl refreshing={screen.refreshing} onRefresh={screen.onRefresh} />
      }
      footer={
        <Button
          title={t('createEvent.createNew')}
          onPress={screen.onCreateNew}
          style={styles.createNew}
          textStyle={styles.createNewText}
        />
      }
    >
      <Text style={styles.subtitle}>{t('createEvent.importSubtitle')}</Text>
      <View style={styles.list}>
        {screen.events.map((event) => (
          <SinEnvolturasEventCard
            key={event.id}
            name={event.name}
            coverImageUrl={event.coverImageUrl}
            day={event.day}
            month={event.month}
            importLabel={t('createEvent.importData')}
            importing={event.importing}
            disabled={screen.importing && !event.importing}
            onImport={() => screen.onImport(event.id)}
          />
        ))}
      </View>
    </CreateEventScreen>
  );
}

const styles = StyleSheet.create({
  subtitle: {
    color: colors.neutral.primary,
    fontFamily: fontFamilies.signikaLight,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '300',
    marginBottom: 16,
  },
  list: {
    gap: 16,
  },
  createNew: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.accent[500],
  },
  createNewText: {
    color: colors.accent[500],
  },
});
