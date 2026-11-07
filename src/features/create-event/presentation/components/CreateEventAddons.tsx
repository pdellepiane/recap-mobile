import {
  CREATE_EVENT_ADDON_PRODUCT_IDS,
  type CreateEventAddonKey,
} from '@/src/features/create-event/data/createEventPlan';
import { useTranslation } from '@/src/i18n';
import { colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type Props = {
  addonKeys: readonly CreateEventAddonKey[];
  selectedKeys: readonly CreateEventAddonKey[];
  prices: Record<string, string>;
  onToggle: (key: CreateEventAddonKey) => void;
  onViewDemo: () => void;
};

const TITLE_KEY: Record<CreateEventAddonKey, 'createEvent.addonStorageRenewalTitle' | 'createEvent.addonUnlimitedStorageTitle' | 'createEvent.addonRecapTitle' | 'createEvent.addonFaceTitle'> = {
  storage_renewal: 'createEvent.addonStorageRenewalTitle',
  unlimited_storage: 'createEvent.addonUnlimitedStorageTitle',
  recap: 'createEvent.addonRecapTitle',
  facial_recognition: 'createEvent.addonFaceTitle',
};

const BODY_KEY: Record<CreateEventAddonKey, 'createEvent.addonStorageRenewalBody' | 'createEvent.addonUnlimitedStorageBody' | 'createEvent.addonRecapBody' | 'createEvent.addonFaceBody'> = {
  storage_renewal: 'createEvent.addonStorageRenewalBody',
  unlimited_storage: 'createEvent.addonUnlimitedStorageBody',
  recap: 'createEvent.addonRecapBody',
  facial_recognition: 'createEvent.addonFaceBody',
};

export function CreateEventAddons({
  addonKeys,
  selectedKeys,
  prices,
  onToggle,
  onViewDemo,
}: Props) {
  const { t } = useTranslation();
  if (addonKeys.length === 0) {
    return null;
  }

  return (
    <View>
      <Text style={styles.sectionTitle}>{t('createEvent.addonsTitle')}</Text>
      {addonKeys.map((key) => {
        const productId = CREATE_EVENT_ADDON_PRODUCT_IDS[key];
        const price = prices[productId];
        const selected = selectedKeys.includes(key);
        return (
          <Pressable
            key={key}
            onPress={() => onToggle(key)}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: selected }}
            accessibilityLabel={t(TITLE_KEY[key])}
            style={[styles.row, selected ? styles.rowSelected : null]}
          >
            <View
              style={[styles.check, selected ? styles.checkOn : styles.checkOff]}
              accessibilityElementsHidden
              importantForAccessibility="no"
            >
              {selected ? (
                <Ionicons name="checkmark" size={14} color={colors.neutral.onLime} />
              ) : null}
            </View>
            <View style={styles.copy}>
              <Text style={styles.title}>{t(TITLE_KEY[key])}</Text>
              <Text style={styles.body}>{t(BODY_KEY[key])}</Text>
              {key === 'recap' ? (
                <Pressable
                  onPress={onViewDemo}
                  accessibilityRole="button"
                  accessibilityLabel={t('createEvent.viewDemo')}
                  style={styles.demo}
                >
                  <Text style={styles.demoText}>{t('createEvent.viewDemo')}</Text>
                </Pressable>
              ) : null}
            </View>
            <Text style={styles.price}>
              {price ?? t('createEvent.addonPriceUnavailable')}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  sectionTitle: {
    color: colors.neutral.primary,
    fontFamily: fontFamilies.signikaRegular,
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '400',
    marginBottom: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginTop: 10,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.overlay.white22,
    backgroundColor: colors.background.tertiary,
  },
  rowSelected: {
    borderColor: colors.accent[500],
    borderWidth: 2,
    backgroundColor: colors.background.elevated,
  },
  check: {
    width: 22,
    height: 22,
    borderRadius: 6,
    marginTop: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkOff: {
    borderWidth: 1.5,
    borderColor: colors.neutral.secondary,
    backgroundColor: colors.transparent.white,
  },
  checkOn: {
    backgroundColor: colors.accent[500],
  },
  copy: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    color: colors.neutral.primary,
    fontFamily: fontFamilies.signikaMedium,
    fontSize: 16,
    lineHeight: 22,
  },
  body: {
    color: colors.neutral.secondary,
    fontFamily: fontFamilies.signikaLight,
    fontSize: 13,
    lineHeight: 18,
    marginTop: 2,
  },
  demo: {
    marginTop: 8,
    alignSelf: 'flex-start',
  },
  demoText: {
    color: colors.accent[500],
    fontFamily: fontFamilies.bold,
    fontSize: 14,
    fontWeight: '700',
  },
  price: {
    color: colors.neutral.primary,
    fontFamily: fontFamilies.signikaMedium,
    fontSize: 14,
    lineHeight: 20,
  },
});
