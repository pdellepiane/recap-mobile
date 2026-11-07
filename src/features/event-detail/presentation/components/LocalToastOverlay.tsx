import { UserToastHost } from '@/src/ui';

/** Toast host for modal/sheet screens — pairs with `showUserToast(..., { surface: 'local' })`. */
export function LocalToastOverlay() {
  return <UserToastHost surface="local" />;
}
