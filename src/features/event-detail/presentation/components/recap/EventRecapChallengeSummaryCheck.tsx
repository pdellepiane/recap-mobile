import { colors } from '@/src/ui';
import Svg, { Path } from 'react-native-svg';

/** Thin lime check beside the correct option label. */
export function EventRecapChallengeSummaryCheck() {
  return (
    <Svg width={24} height={24} viewBox="0 0 13 13" accessibilityElementsHidden>
      <Path
        d="M2 6.8 5.1 9.8 11 3.4"
        stroke={colors.accent[400]}
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </Svg>
  );
}
