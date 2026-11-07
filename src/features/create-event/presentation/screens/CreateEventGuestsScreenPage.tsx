import { CreateEventGuestSlider } from '../components/CreateEventGuestSlider';
import { CreateEventPlanFeatures } from '../components/CreateEventPlanFeatures';
import { CreateEventScreen } from '../components/CreateEventScreen';
import { useCreateEventGuestsScreen } from '../hooks/useCreateEventGuestsScreen';
import { useTranslation } from '@/src/i18n';
import { Button, Spinner, colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { StyleSheet, Text, View } from 'react-native';

export function CreateEventGuestsScreenPage() {
  const { t } = useTranslation();
  const screen = useCreateEventGuestsScreen();
  const priceTitle = screen.paid
    ? (screen.payPrice ??
      (screen.pricesLoading ? t('createEvent.priceLoading') : t('createEvent.priceUnavailable')))
    : t('createEvent.priceFree');

  return (
    <View style={styles.root}>
      <CreateEventScreen
        scroll
        title={t('createEvent.finalTitle')}
        footer={
          <View style={styles.footer}>
            <View style={styles.price}>
              <Text style={styles.priceTitle} numberOfLines={1} ellipsizeMode="tail">
                {priceTitle}
              </Text>
              <Text style={styles.priceHint} numberOfLines={1} ellipsizeMode="tail">
                {t('createEvent.guestCap', { count: screen.plan.maxGuests })}
              </Text>
            </View>
            <Button
              title={t('createEvent.create')}
              onPress={screen.onCreate}
              loading={screen.submitting}
              loadingText={t('createEvent.creating')}
              disabled={
                screen.submitting || (screen.paid && screen.payAvailable && !screen.payPrice)
              }
              style={styles.create}
            />
          </View>
        }
      >
        <View style={[styles.card, styles.guestsCard]}>
          <Text style={[styles.cardTitle, styles.guestsCardTitle]}>
            {t('createEvent.guestsTitle')}
          </Text>
          <CreateEventGuestSlider value={screen.maxGuests} onChange={screen.onChangeGuests} />
          <Text style={styles.planName}>{screen.planName}</Text>
          <Text style={styles.planCap}>
            {t('createEvent.guestCap', { count: screen.plan.maxGuests })}
          </Text>
          <CreateEventPlanFeatures plan={screen.plan} onViewDemo={screen.onViewDemo} />
        </View>
      </CreateEventScreen>
      {screen.submitting ? (
        <View
          style={styles.busyOverlay}
          pointerEvents="auto"
          accessibilityLabel={t('createEvent.creating')}
          accessibilityRole="progressbar"
        >
          <Spinner />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  busyOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 20,
  },
  card: {
    backgroundColor: colors.background.tertiary,
    borderRadius: 24,
    padding: 24,
  },
  cardTitle: {
    color: colors.neutral.primary,
    fontFamily: fontFamilies.signikaRegular,
    fontSize: 28,
    lineHeight: 36,
    fontWeight: '400',
  },
  guestsCard: {
    marginTop: 30,
    marginBottom: 24,
  },
  guestsCardTitle: {
    marginBottom: 16,
  },
  planName: {
    color: colors.neutral.primary,
    fontFamily: fontFamilies.signikaMedium,
    fontSize: 18,
    lineHeight: 24,
    marginTop: 20,
  },
  planCap: {
    color: colors.neutral.secondary,
    fontFamily: fontFamilies.signikaRegular,
    fontSize: 15,
    lineHeight: 22,
    marginTop: 2,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  price: {
    flexShrink: 1,
    maxWidth: '50%',
  },
  priceTitle: {
    color: colors.neutral.primary,
    fontFamily: fontFamilies.medium,
    fontSize: 28,
    lineHeight: 36,
    fontWeight: '500',
    textOverflow: 'ellipsis',
  },
  priceHint: {
    color: colors.neutral.primary,
    fontFamily: fontFamilies.signikaRegular,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '400',
    marginTop: 2,
  },
  create: {
    flexGrow: 1,
  },
});
