// The Learnova logo: a lime L whose foot turns upward, on a dark tile.
// The same drawing is used for the app icon files in assets/.

import Svg, { Path, Rect } from 'react-native-svg';

import { colors } from '@/theme/tokens';

export function Logo({ size = 40 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 96 96" accessibilityLabel="Learnova">
      <Rect width={96} height={96} rx={22} fill={colors.pill} />
      <Path d="M29 28V67h17l21-26" fill="none" stroke={colors.lime} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
