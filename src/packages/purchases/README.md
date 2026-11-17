# @packages/purchases

## Purpose and responsibilities
`Purchases` abstraction plus a `RevenueCatPurchases` adapter for **one-time
(non-subscription) products**. Subscription packages are reported in
offerings (`isSubscription: true`) but `purchasePackage` refuses to buy them.

## Public API
`Purchases`:
- `isAvailable()` — `true` only when a platform key is set **and** the
  `RNPurchases` native module is linked.
- `configure(appUserId?)` — configures the SDK once (and `logIn`s when an
  id is passed). Other methods call it lazily, so calling it is optional.
- `getOfferings()` — the configured offering, else Current, else all.
- `getOneTimePackage()` — the configured package, or the first
  non-subscription package (configured offering first, then the rest).
- `purchasePackage(packageId)` — matches package identifier or product id.
- `restorePurchases()`, `getCustomerInfo()`
- `logOut()` — returns the RevenueCat customer to anonymous; never throws.

Models: `PurchaseOffering`, `PurchasePackageSummary` (includes `productId`),
`CustomerPurchaseInfo`, `PurchaseResult`.
Errors: `PurchasesUnavailableError`, `PurchaseFailedError`.

## Dependencies
`react-native-purchases` (RevenueCat SDK) — loaded with a guarded
`require`, so a missing native module leaves the adapter inert.

## Configuration
```ts
new RevenueCatPurchases({
  iosApiKey,            // appl_…
  androidApiKey,        // goog_…
  testApiKey,           // test_… — overrides platform keys when set
  offeringIdentifier,   // optional; empty uses Current
  packageIdentifier,    // optional, e.g. `one-shot-recharge`
  onError,              // optional reporter for swallowed SDK failures
});
```
Blank strings are treated as unset.

## Environment variables / keys
- `EXPO_PUBLIC_REVENUECAT_IOS_KEY`
- `EXPO_PUBLIC_REVENUECAT_ANDROID_KEY`
- `EXPO_PUBLIC_REVENUECAT_TEST_KEY` + `EXPO_PUBLIC_REVENUECAT_USE_TEST_STORE=1`
  (only honored in `__DEV__`)
- `EXPO_PUBLIC_REVENUECAT_OFFERING`
- `EXPO_PUBLIC_REVENUECAT_PACKAGE`

All keys are RevenueCat **public SDK keys**, safe for client bundles.

## External dashboard setup (RevenueCat project)
1. Create a RevenueCat project.
2. Add your iOS and Android apps (bundle ID / package name must match `app.json`).
3. Create one-time (consumable / non-consumable) products in App Store
   Connect / Google Play Console.
4. Create Entitlements in RevenueCat and attach products to them if needed.
5. Create an Offering with the one-time Package(s).
6. Copy the platform **public** API keys into `.env`.
7. Use RevenueCat sandbox/test accounts, or the Test Store key, for testing.

## Usage examples
```ts
if (purchases.isAvailable()) {
  const pkg = await purchases.getOneTimePackage();
  if (pkg) {
    const result = await purchases.purchasePackage(pkg.id);
    if (result.userCancelled) return;
  }
}
```

## Error behavior
- Not available → `getOfferings`/`getOneTimePackage`/`getCustomerInfo`
  return empty/`null`; `configure`/`logOut` no-op; `purchasePackage` and
  `restorePurchases` throw `PurchasesUnavailableError`.
- User cancellation → `{ success: false, userCancelled: true }` (no throw).
- Unknown/subscription package or store failure → `PurchaseFailedError`.
- `getOfferings` failures are swallowed (returns `[]`) and sent to `onError`.

## Testing
Inject a fake `Purchases` with canned `PurchaseResult`s; never call a real
RevenueCat project or app store in tests.

## Security/secrets
Only public SDK keys go in `EXPO_PUBLIC_*` vars. Never commit RevenueCat
**secret/server** keys to the repo.

## Expo Go vs development-build limitations
In Expo Go the native module is absent, so `isAvailable()` is `false` and
the SDK is never touched. Real purchases need a development build
(`npx expo run:ios` / `npx expo run:android`).
