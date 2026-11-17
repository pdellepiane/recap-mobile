import analytics from '@/src/core/analytics';
import { errorReporter, eventRepository, purchases } from '@/src/core/di/container';
import { isApiRequestError } from '@/src/core/http/ApiRequestError';
import { queryClient } from '@/src/core/query/queryClient';
import { useAuth } from '@/src/features/auth/presentation/context/AuthContext';
import { buildCreateEventBody } from '@/src/features/create-event/data/createEventBody';
import {
  getCreateEventDraft,
  isCreateEventPaid,
  updateCreateEventDraft,
} from '@/src/features/create-event/data/createEventDraft';
import {
  availableAddonKeys,
  planFromMaxGuests,
  snapCreateEventGuests,
  toggleAddonKey,
  type CreateEventAddonKey,
} from '@/src/features/create-event/data/createEventPlan';
import {
  getCreateEventProductPrices,
  isCreateEventPurchaseAvailable,
  purchaseCreateEventPass,
} from '@/src/features/create-event/data/createEventPurchase';
import { describePurchasesError } from '@/src/packages/purchases/src';
import { useTranslation } from '@/src/i18n';
import { useCoordinator } from '@/src/navigation/useCoordinator';
import { showUserToast } from '@/src/ui';
import { useCallback, useEffect, useMemo, useState } from 'react';

export function useCreateEventGuestsScreen() {
  const { t } = useTranslation();
  const { session } = useAuth();
  const { finishCreateEventAndOpenDetail, goToCreateEventRecapDemo } = useCoordinator();
  const [maxGuests, setMaxGuests] = useState(() => getCreateEventDraft().maxGuests);
  const [addonKeys, setAddonKeys] = useState<CreateEventAddonKey[]>(
    () => getCreateEventDraft().addonKeys,
  );
  const [productPrices, setProductPrices] = useState<Record<string, string>>({});
  const [pricesLoading, setPricesLoading] = useState(false);
  const [pricesError, setPricesError] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const purchaseAvailable = isCreateEventPurchaseAvailable();
  const plan = useMemo(() => planFromMaxGuests(maxGuests), [maxGuests]);
  const visibleAddonKeys = useMemo(() => availableAddonKeys(plan), [plan]);
  const paid = isCreateEventPaid(maxGuests);
  const planPrice = plan.productId ? (productPrices[plan.productId] ?? null) : null;

  const loadPrices = useCallback(async () => {
    setPricesLoading(true);
    setPricesError(false);
    try {
      const next = await getCreateEventProductPrices();
      setProductPrices(next);
      const empty = Object.keys(next).length === 0;
      setPricesError(purchaseAvailable && empty);
      if (empty) {
        // `sdk_unavailable` = build has no RevenueCat key / native module;
        // `no_prices` = SDK ran but the store returned no priced products.
        void analytics.trackEvent(analytics.events.create_event_prices_unavailable, {
          what: 'create_event_prices_unavailable',
          why: 'load_prices',
          reason: purchaseAvailable ? 'no_prices' : 'sdk_unavailable',
          ...purchases.getDiagnostics(),
        });
      }
    } catch (error) {
      if (__DEV__) {
        console.warn('[createEvent] loadPrices failed', error);
      }
      setProductPrices({});
      setPricesError(purchaseAvailable);
      errorReporter.captureException(error, { area: 'purchases', operation: 'loadPrices' });
      void analytics.trackEvent(analytics.events.create_event_prices_unavailable, {
        what: 'create_event_prices_unavailable',
        why: 'load_prices',
        reason: 'error',
        ...purchases.getDiagnostics(),
        ...describePurchasesError(error),
      });
    } finally {
      setPricesLoading(false);
    }
  }, [purchaseAvailable]);

  useEffect(() => {
    void loadPrices();
  }, [loadPrices]);

  const onChangeGuests = (value: number) => {
    const guests = snapCreateEventGuests(value);
    setMaxGuests(guests);
    updateCreateEventDraft({ maxGuests: guests });
    setAddonKeys(getCreateEventDraft().addonKeys);
  };

  const onToggleAddon = (key: CreateEventAddonKey) => {
    const next = toggleAddonKey(getCreateEventDraft().addonKeys, key);
    updateCreateEventDraft({ addonKeys: next });
    setAddonKeys(getCreateEventDraft().addonKeys);
    void analytics.trackEvent(analytics.events.toggle_option, {
      what: 'create_event_addon_toggled',
      why: 'user_create_event',
      addon: key,
      enabled: getCreateEventDraft().addonKeys.includes(key),
    });
  };

  const onViewDemo = () => {
    goToCreateEventRecapDemo();
  };

  const createEvent = async (): Promise<boolean> => {
    const built = buildCreateEventBody(getCreateEventDraft());
    if (!built.ok) {
      showUserToast(t('createEvent.createMissingName'));
      return false;
    }
    try {
      const event = await eventRepository.createEvent(built.body, {
        creatorUserId: session?.user.id,
      });
      if (!event) {
        showUserToast(t('createEvent.createFailed'));
        return false;
      }
      updateCreateEventDraft({
        createdEventId: event.id,
        invitationCode: event.invitationCode ?? null,
        shareUrl: event.shareUrl,
      });
      void queryClient.invalidateQueries({ queryKey: ['homeFeed'] });
      void analytics.trackEvent(analytics.events.create_event_submitted, {
        what: 'create_event_submitted',
        why: 'user_create_event',
        event_id: event.id,
        max_guests: maxGuests,
        paid,
        recap_enabled: getCreateEventDraft().recapEnabled,
        plan: plan.key,
      });
      finishCreateEventAndOpenDetail(event.id);
      return true;
    } catch (error) {
      showUserToast(isApiRequestError(error) ? error.message : t('createEvent.createFailed'));
      return false;
    }
  };

  const purchaseAndCreate = async () => {
    if (!purchaseAvailable) {
      // Never create a paid event without a completed store purchase.
      void analytics.trackEvent(analytics.events.create_event_purchase_unavailable, {
        what: 'create_event_purchase_unavailable',
        why: 'user_create_event',
        plan: plan.key,
        ...purchases.getDiagnostics(),
      });
      showUserToast(t('createEvent.payUnavailable'));
      return;
    }
    if (!plan.productId || !planPrice) {
      void analytics.trackEvent(analytics.events.create_event_purchase_failed, {
        what: 'create_event_purchase_failed',
        why: 'user_create_event',
        result: plan.productId ? 'no_price' : 'no_product_id',
        plan: plan.key,
        ...purchases.getDiagnostics(),
      });
      showUserToast(t('createEvent.payFailed'));
      return;
    }

    void analytics.trackEvent(analytics.events.create_event_purchase_started, {
      what: 'create_event_purchase_started',
      why: 'user_create_event',
      max_guests: maxGuests,
      plan: plan.key,
    });
    // Presents the native App Store / Google Play purchase sheet.
    const result = await purchaseCreateEventPass(session?.user.id, plan.productId);
    if (result === 'cancelled') {
      void analytics.trackEvent(analytics.events.create_event_purchase_cancelled, {
        what: 'create_event_purchase_cancelled',
        why: 'user_create_event',
      });
      return;
    }
    if (result !== 'purchased') {
      void analytics.trackEvent(analytics.events.create_event_purchase_failed, {
        what: 'create_event_purchase_failed',
        why: 'user_create_event',
        result,
        plan: plan.key,
        ...purchases.getDiagnostics(),
      });
      showUserToast(t('createEvent.payFailed'));
      return;
    }
    void analytics.trackEvent(analytics.events.create_event_purchase_succeeded, {
      what: 'create_event_purchase_succeeded',
      why: 'user_create_event',
    });
    await createEvent();
  };

  const onCreate = () => {
    if (submitting) {
      return;
    }
    setSubmitting(true);
    void (paid ? purchaseAndCreate() : createEvent()).finally(() => setSubmitting(false));
  };

  return {
    maxGuests,
    onChangeGuests,
    plan,
    planName: t(`createEvent.planName.${plan.key}`),
    addonKeys: visibleAddonKeys,
    selectedAddonKeys: addonKeys,
    onToggleAddon,
    productPrices,
    onViewDemo,
    paid,
    payPrice: planPrice,
    pricesLoading,
    pricesError,
    onRetryPrices: () => {
      void loadPrices();
    },
    payAvailable: purchaseAvailable,
    submitting,
    onCreate,
  };
}
