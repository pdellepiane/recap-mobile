const EXTRA_SCROLL_GAP = 16;

/** Join FAB size; native tab bar insets the scene, so screens only pad for this overlay. */
export const JOIN_EVENT_FAB_SIZE = 64;
export const JOIN_EVENT_FAB_GAP = 12;
export const FLOATING_TAB_BAR_PILL_HEIGHT = JOIN_EVENT_FAB_SIZE;

/** Bottom padding so tab-screen content clears the join FAB above the native tab bar. */
export function floatingTabBarContentPadding(_bottomInset: number): number {
  return JOIN_EVENT_FAB_SIZE + JOIN_EVENT_FAB_GAP + EXTRA_SCROLL_GAP;
}
