// The Learnova logo: a lime L whose foot turns upward, on a dark tile.
// The same drawing is used for the app icon files in assets/.

import Svg, { Path, Rect } from 'react-native-svg';

import { light, useIsDark } from '@/theme/theme';

export function Logo({ size = 40 }: { size?: number }) {
  // The mark keeps its own colours. On a dark page the tile is a shade
  // lighter so its edge still shows.
  const tile = useIsDark() ? '#232A20' : light.pill;
  return (
    <Svg width={size} height={size} viewBox="0 0 96 96" accessibilityLabel="Learnova">
      <Rect width={96} height={96} rx={22} fill={tile} />
      <Path d="M29 28V67h17l21-26" fill="none" stroke={light.lime} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
