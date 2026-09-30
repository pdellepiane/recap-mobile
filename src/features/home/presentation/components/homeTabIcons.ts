import { images } from '@/src/assets/images';
import type { ImageSourcePropType } from 'react-native';

export const HOME_TAB_ICONS: Record<
  string,
  { active: ImageSourcePropType; inactive: ImageSourcePropType }
> = {
  index: { active: images.tabs.homeActive, inactive: images.tabs.homeInactive },
  notifications: {
    active: images.tabs.notificationsActive,
    inactive: images.tabs.notificationsInactive,
  },
  profile: { active: images.tabs.profileActive, inactive: images.tabs.profileInactive },
};
