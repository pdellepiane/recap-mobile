import type { CreateEventPlan } from '@/src/features/create-event/data/createEventPlan';
import { planFeatures } from '@/src/features/create-event/data/createEventPlan';
import { useTranslation } from '@/src/i18n';
import { colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type Props = {
  plan: CreateEventPlan;
  onViewDemo: () => void;
};

function formatCount(value: number, locale: string): string {
  const tag = locale.toLowerCase().startsWith('en') ? 'en-US' : 'es-ES';
  return new Intl.NumberFormat(tag).format(value);
}

export function CreateEventPlanFeatures({ plan, onViewDemo }: Props) {
  const { t, i18n } = useTranslation();
  const features = planFeatures(plan);
  const showDemo = plan.includes.includes('recap');

  return (
    <View>
      {features.map((feature) => {
        const label =
          feature.key === 'max_guests'
            ? t('createEvent.planFeatureGuests', { count: feature.count ?? 0 })
            : feature.key === 'max_photos'
              ? t('createEvent.planFeaturePhotos', {
                  count: formatCount(feature.count ?? 0, i18n.language),
                })
              : feature.key === 'storage_months'
                ? t('createEvent.planFeatureStorage', { count: feature.count ?? 0 })
                : feature.key === 'recap'
                  ? t('createEvent.planFeatureRecap')
                  : t('createEvent.planFeatureFace');
        return (
          <View key={feature.key} style={styles.row}>
            <Ionicons
              name="checkmark-circle"
              size={20}
              color={colors.accent[500]}
              accessibilityElementsHidden
              importantForAccessibility="no"
            />
            <Text style={styles.label}>{label}</Text>
          </View>
        );
      })}
      {showDemo ? (
        <Pressable
          onPress={onViewDemo}
          accessibilityRole="button"
          accessibilityLabel={t('createEvent.viewDemo')}
          style={styles.demo}
        >
          <Text style={styles.demoText}>{t('createEvent.viewDemo')}</Text>
          <Ionicons name="arrow-forward" size={14} color={colors.accent[500]} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginTop: 12,
  },
  label: {
    flex: 1,
    color: colors.neutral.primary,
    fontFamily: fontFamilies.signikaRegular,
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '400',
  },
  demo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 16,
  },
  demoText: {
    color: colors.accent[500],
    fontFamily: fontFamilies.bold,
    fontSize: 16,
    lineHeight: 16,
    fontWeight: '700',
  },
});
