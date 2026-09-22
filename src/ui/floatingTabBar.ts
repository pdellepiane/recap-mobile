const MIN_BOTTOM_INSET = 10;
const FLOAT_GAP = 8;
const EXTRA_SCROLL_GAP = 16;

export const FLOATING_TAB_BAR_PILL_HEIGHT = 64;
export const FLOATING_TAB_BAR_TOP_GAP = 8;

/** Bottom padding so tab-screen content clears the floating glass bar. */
export function floatingTabBarContentPadding(bottomInset: number): number {
  return (
    FLOATING_TAB_BAR_TOP_GAP +
    FLOATING_TAB_BAR_PILL_HEIGHT +
    Math.max(bottomInset, MIN_BOTTOM_INSET) +
    FLOAT_GAP +
    EXTRA_SCROLL_GAP
  );
}

export function floatingTabBarBottomInset(bottomInset: number): number {
  return Math.max(bottomInset, MIN_BOTTOM_INSET) + FLOAT_GAP;
}
