// Line icons from the design canvas (24×24, round caps).

import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { useColors } from '@/theme/theme';

export type IconName =
  | 'home' | 'book' | 'clipboard' | 'users' | 'trend' | 'flame' | 'back' | 'chevron' | 'arrowRight'
  | 'arrowUpRight' | 'close' | 'check' | 'bulb' | 'target' | 'flask' | 'refresh' | 'clock'
  | 'calculator' | 'flag' | 'search' | 'zap' | 'leaf' | 'shield' | 'user' | 'list'
  | 'down' | 'up' | 'play' | 'file' | 'download' | 'calendar' | 'cap' | 'edit' | 'logout' | 'moon' | 'mail' | 'trash'
  | 'plus' | 'dots';

const SHAPES: Record<IconName, React.ReactNode> = {
  home: (<><Path d="M3 10.5 12 3l9 7.5" /><Path d="M5 9.5V20h14V9.5" /><Path d="M10 20v-6h4v6" /></>),
  book: (<><Path d="M2 5.5C4.5 4 7.5 4 12 6c4.5-2 7.5-2 10-.5V19c-2.5-1.5-5.5-1.5-10 .5-4.5-2-7.5-2-10-.5z" /><Path d="M12 6v13.5" /></>),
  clipboard: (<><Rect x={5} y={4} width={14} height={17} rx={2} /><Path d="M9 4V3h6v1" /><Path d="M9 11h6M9 15h4" /></>),
  users: (<><Circle cx={9} cy={8} r={3.5} /><Path d="M2.5 20a6.5 6.5 0 0 1 13 0" /><Path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6" /></>),
  trend: (<><Path d="M3 17l6-6 4 4 8-8" /><Path d="M15 7h6v6" /></>),
  flame: <Path d="M12 22c3.9 0 7-2.8 7-7 0-4-3-6.5-4.5-9.5-.8 2.3-2 3.5-3.5 4C11 6 9.5 4 8 2.5 8 7 5 9 5 15c0 4.2 3.1 7 7 7z" />,
  back: <Path d="M15 5l-7 7 7 7" />,
  chevron: <Path d="M9 5l7 7-7 7" />,
  arrowRight: <Path d="M5 12h14M13 6l6 6-6 6" />,
  arrowUpRight: <Path d="M7 17 17 7M8 7h9v9" />,
  close: <Path d="M6 6l12 12M18 6 6 18" />,
  check: <Path d="M5 12.5l4.5 4.5L19 7.5" />,
  bulb: (<><Path d="M9 18h6M10 21h4" /><Path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z" /></>),
  target: (<><Circle cx={12} cy={12} r={9} /><Circle cx={12} cy={12} r={5} /><Circle cx={12} cy={12} r={1.5} /></>),
  flask: (<><Path d="M9 3h6" /><Path d="M10 3v6L5 18a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3" /><Path d="M7.5 14h9" /></>),
  refresh: (<><Path d="M20 11a8 8 0 0 0-14.5-4.5L4 8" /><Path d="M4 3v5h5" /><Path d="M4 13a8 8 0 0 0 14.5 4.5L20 16" /><Path d="M20 21v-5h-5" /></>),
  clock: (<><Circle cx={12} cy={12} r={9} /><Path d="M12 7v5l3 2" /></>),
  calculator: (<><Rect x={5} y={3} width={14} height={18} rx={2} /><Path d="M8 7h8" /><Path d="M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01" /></>),
  flag: (<><Path d="M5 21V4" /><Path d="M5 4h11l-2 4 2 4H5" /></>),
  search: (<><Circle cx={11} cy={11} r={7} /><Path d="M20 20l-3.5-3.5" /></>),
  zap: <Path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z" />,
  leaf: (<><Path d="M5 21c0-9 5-15 15-16-1 10-7 15-15 16z" /><Path d="M5 21l8-8" /></>),
  shield: <Path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />,
  user: (<><Circle cx={12} cy={8} r={4} /><Path d="M4 21a8 8 0 0 1 16 0" /></>),
  list: (<><Path d="M9 6h11M9 12h11M9 18h11" /><Path d="M4 6h.01M4 12h.01M4 18h.01" /></>),
  down: <Path d="M5 9l7 7 7-7" />,
  up: <Path d="M5 15l7-7 7 7" />,
  play: <Path d="M8 5l11 7-11 7z" />,
  file: (<><Path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><Path d="M14 3v5h5" /><Path d="M9 13h6M9 17h4" /></>),
  download: <Path d="M12 4v11M7 10l5 5 5-5M5 20h14" />,
  calendar: (<><Rect x={3} y={5} width={18} height={16} rx={2} /><Path d="M3 10h18M8 3v4M16 3v4" /></>),
  cap: (<><Path d="M2 9l10-5 10 5-10 5z" /><Path d="M6 11v5c3 2 9 2 12 0v-5" /></>),
  edit: <Path d="M4 20h4L19 9l-4-4L4 16z" />,
  logout: (<><Path d="M15 4h4v16h-4" /><Path d="M10 8l-4 4 4 4" /><Path d="M6 12h10" /></>),
  moon: <Path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />,
  mail: (<><Rect x={3} y={5} width={18} height={14} rx={2} /><Path d="M3 7l9 6 9-6" /></>),
  trash: (<><Path d="M4 7h16M9 7V4h6v3" /><Path d="M6 7l1 13h10l1-13" /></>),
  plus: <Path d="M12 5v14M5 12h14" />,
  dots: <Path d="M5 12h.01M12 12h.01M19 12h.01" />,
};

export function Icon({ name, size = 20, color, strokeWidth = 1.8 }: {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
}) {
  const colors = useColors();
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color ?? colors.ink}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {SHAPES[name]}
    </Svg>
  );
}
