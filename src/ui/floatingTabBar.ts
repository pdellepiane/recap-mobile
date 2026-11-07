import { Platform } from 'react-native';

/** Native tab bar overlays the scene; iOS 26 pill is taller than the classic 49pt bar. */
const IOS_TAB_BAR_OVERLAY = 72;

/** Join FAB size; native tab bar insets the scene, so screens only pad for this overlay. */
export const JOIN_EVENT_FAB_SIZE = 64;
export const JOIN_EVENT_FAB_GAP = 12;
export const FLOATING_TAB_BAR_PILL_HEIGHT = JOIN_EVENT_FAB_SIZE;

/** Bottom padding so the last tab-screen row clears the native tab bar. */
export function floatingTabBarContentPadding(bottomInset: number): number {
  if (Platform.OS === 'ios') {
    return IOS_TAB_BAR_OVERLAY + bottomInset;
  }
  return JOIN_EVENT_FAB_SIZE + JOIN_EVENT_FAB_GAP;
}
