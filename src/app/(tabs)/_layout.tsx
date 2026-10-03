// The floating pill nav bar from the design: the current tab is a solid pill
// with its name, the others are round icon buttons.
//
// Changing tab makes the pill glide along the bar to the new tab while the
// icons step aside for it, the new screen slides in from the side it came
// from, and the tab's icon does a small move of its own (the home icon
// hops, the book turns a page, and so on).
//
// Everything that moves is a slide or a fade, never a change of size, so
// the phone can animate it by itself and it stays smooth even while the
// new screen is still being built.

import { Redirect } from 'expo-router';
import {
  defaultTabsSlotRender,
  TabList,
  TabSlot,
  TabTrigger,
  Tabs,
  type TabListProps,
  type TabTriggerSlotProps,
} from 'expo-router/ui';
import { createContext, forwardRef, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, Pressable, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { Icon, type IconName } from '@/components/Icon';
import { T } from '@/components/Text';
import { useAppState } from '@/data/store';
import { themed, useColors } from '@/theme/theme';

// What each tab's icon does when its tab opens.
type Motion = 'hop' | 'flip' | 'wiggle' | 'pop' | 'rise';

const TABS: { name: string; href: string; label: string; icon: IconName; motion: Motion }[] = [
  { name: 'index', href: '/', label: 'Today', icon: 'home', motion: 'hop' },
  { name: 'subjects', href: '/subjects', label: 'Subjects', icon: 'book', motion: 'flip' },
  { name: 'mocks', href: '/mocks', label: 'Mocks', icon: 'clipboard', motion: 'wiggle' },
  { name: 'groups', href: '/groups', label: 'Groups', icon: 'users', motion: 'pop' },
  { name: 'progress', href: '/progress', label: 'Progress', icon: 'trend', motion: 'rise' },
];

const SCREEN_MS = 260;
const LABEL_MS = 180;
const ICON_MS = 620;
const ICON_DELAY_MS = 90;
const ease = Easing.bezier(0.2, 0.8, 0.2, 1);
// A soft spring: the pill arrives quickly and settles without bouncing about.
const GLIDE = { stiffness: 260, damping: 26, mass: 1 };
// The web has no native animation driver, so animations run in JavaScript there.
const NATIVE = Platform.OS !== 'web';

// People who turn on "Remove animations" on their phone get instant changes.
function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduced).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => sub.remove();
  }, []);
  return reduced;
}

// The tab that was showing before the current one, so a new screen knows
// which side to slide in from.
let previousTab = 0;

export default function TabLayout() {
  // A student who hasn't given a name yet starts at the welcome screen, and
  // one who hasn't chosen exams and subjects yet goes to the setup steps.
  const { firstName, setupDone } = useAppState();
  if (!firstName) return <Redirect href="/welcome" />;
  if (!setupDone) return <Redirect href="/setup/exams" />;

  return (
    <Tabs>
      <TabSlot
        renderFn={(descriptor, options) =>
          defaultTabsSlotRender(
            {
              ...descriptor,
              render: () => (
                // Its place along the bar (the navigator keeps the tabs in another order).
                <SlideIn active={options.isFocused} index={TABS.findIndex((t) => t.name === descriptor.route.name)}>
                  {descriptor.render()}
                </SlideIn>
              ),
            },
            options,
          )
        }
      />
      <TabList asChild>
        <PillBar>
          {TABS.map((tab, i) => (
            <TabTrigger key={tab.name} name={tab.name} href={tab.href as never} asChild>
              <TabButton index={i} label={tab.label} />
            </TabTrigger>
          ))}
        </PillBar>
      </TabList>
    </Tabs>
  );
}

// Slides a tab's screen in from the side its tab is on, fading up as it
// comes, each time it becomes the current tab.
function SlideIn({ active, index, children }: { active: boolean; index: number; children: ReactNode }) {
  const reduced = useReducedMotion();
  const [shown] = useState(() => new Animated.Value(1));
  // -1 = comes in from the left, 1 = from the right.
  const [side] = useState(() => new Animated.Value(0));
  useLayoutEffect(() => {
    if (!active) {
      shown.setValue(1); // never leave a screen half-faded
      return;
    }
    const from = Math.sign(index - previousTab);
    previousTab = index;
    if (reduced || from === 0) {
      shown.setValue(1);
      return;
    }
    side.setValue(from);
    shown.setValue(0);
    const anim = Animated.timing(shown, { toValue: 1, duration: SCREEN_MS, easing: ease, useNativeDriver: NATIVE });
    anim.start();
    return () => anim.stop();
  }, [active, index, reduced, shown, side]);
  return (
    <Animated.View
      style={{
        flex: 1,
        opacity: shown,
        transform: [{ translateX: Animated.multiply(side, shown.interpolate({ inputRange: [0, 1], outputRange: [28, 0] })) }],
      }}
    >
      {children}
    </Animated.View>
  );
}

// Sizes of the bar's parts. The pill is the same width on every tab (wide
// enough for the longest name), so the bar itself never changes size.
type Geometry = { size: number; gap: number; pad: number; circle: number; pillW: number; pillH: number; labelW: number; labelGap: number; font: number };

// Three sizes, for roomy, ordinary and very narrow phones. `measured` is the
// widest name at the largest text size.
const SIZES = [
  { size: 48, gap: 6, labelGap: 10, end: 16, font: 15 },
  { size: 44, gap: 4, labelGap: 8, end: 14, font: 14 },
  { size: 40, gap: 3, labelGap: 6, end: 12, font: 13 },
];

function geometry(measured: number, tier: (typeof SIZES)[number]): Geometry {
  const circle = tier.size - 8;
  const labelW = Math.ceil((measured * tier.font) / SIZES[0].font);
  return {
    size: tier.size,
    gap: tier.gap,
    pad: 6,
    circle,
    pillH: tier.size + 4,
    labelW,
    labelGap: tier.labelGap,
    font: tier.font,
    pillW: 5 + circle + tier.labelGap + labelW + tier.end,
  };
}
const barWidth = (g: Geometry) => g.pad * 2 + 2 + g.pillW + (TABS.length - 1) * (g.size + g.gap);

// The largest size that fits the screen with a little room either side.
function fit(windowWidth: number, measured: number): Geometry {
  const all = SIZES.map((tier) => geometry(measured, tier));
  return all.find((g) => barWidth(g) <= windowWidth - 16) ?? all[all.length - 1];
}

const BarContext = createContext<{ active: number; setActive: (i: number) => void; slot: (i: number) => { left: number; width: number } } | null>(null);

function PillBar({ children, style, ...props }: TabListProps) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const colors = useColors();
  const styles = useStyles();
  const reduced = useReducedMotion();

  // The names are measured once (see the hidden copies below).
  const [widths, setWidths] = useState<number[]>(() => TABS.map(() => 0));
  const measured = widths.every((w) => w > 0);
  const labelW = Math.max(...widths);
  const g = fit(width, labelW);

  const [active, setActive] = useState(0);
  const step = g.size + g.gap;
  const spread = g.pillW - g.size; // how far the icons after the pill are pushed along

  // Where the pill is, and whether each icon has stepped aside for it.
  const [pillX] = useState(() => new Animated.Value(0));
  const [shifts] = useState(() => TABS.map(() => new Animated.Value(0)));
  const [opens] = useState(() => TABS.map((_, i) => new Animated.Value(i === 0 ? 1 : 0)));
  const [plays] = useState(() => TABS.map(() => new Animated.Value(0)));
  const first = useRef(true);
  const lastActive = useRef(active);

  useEffect(() => {
    const instant = first.current || reduced || !measured;
    if (measured) first.current = false;
    const moves = [
      Animated.spring(pillX, { toValue: active * step, ...GLIDE, useNativeDriver: NATIVE }),
      ...shifts.map((v, i) => Animated.spring(v, { toValue: i > active ? 1 : 0, ...GLIDE, useNativeDriver: NATIVE })),
      ...opens.map((v, i) =>
        Animated.timing(v, { toValue: i === active ? 1 : 0, duration: LABEL_MS, delay: i === active ? 70 : 0, easing: ease, useNativeDriver: NATIVE }),
      ),
    ];
    if (instant) {
      pillX.setValue(active * step);
      shifts.forEach((v, i) => v.setValue(i > active ? 1 : 0));
      opens.forEach((v, i) => v.setValue(i === active ? 1 : 0));
      lastActive.current = active;
      return;
    }
    const anim = Animated.parallel(moves);
    anim.start();

    // The newly opened tab's icon plays its move once.
    let icon: Animated.CompositeAnimation | null = null;
    if (lastActive.current !== active) {
      const play = plays[active];
      play.setValue(0);
      icon = Animated.timing(play, { toValue: 1, duration: ICON_MS, delay: ICON_DELAY_MS, easing: Easing.linear, useNativeDriver: NATIVE });
      icon.start(() => play.setValue(0));
    }
    lastActive.current = active;
    return () => {
      anim.stop();
      icon?.stop();
    };
  }, [active, step, measured, reduced, pillX, shifts, opens, plays]);

  const context = useMemo(
    () => ({
      active,
      setActive,
      slot: (i: number) => ({ left: g.pad + i * step + (i > active ? spread : 0), width: i === active ? g.pillW : g.size }),
    }),
    [active, g.pad, g.pillW, g.size, step, spread],
  );

  const top = (g.pillH + g.pad * 2 - g.size) / 2;
  const aside = (i: number) => shifts[i].interpolate({ inputRange: [0, 1], outputRange: [0, spread] });

  return (
    <View {...props} style={[styles.wrap, { bottom: 12 + insets.bottom }]} pointerEvents="box-none">
      <View
        style={[styles.bar, { width: barWidth(g), height: g.pillH + g.pad * 2 + 2, opacity: measured ? 1 : 0 }]}
        accessibilityRole="tablist"
      >
        {/* The round buttons. The one under the pill fades out. */}
        {TABS.map((tab, i) => (
          <Animated.View
            key={tab.name}
            pointerEvents="none"
            style={[
              styles.round,
              {
                left: g.pad + i * step,
                top,
                width: g.size,
                height: g.size,
                opacity: opens[i].interpolate({ inputRange: [0, 1], outputRange: [1, 0] }),
                transform: [{ translateX: aside(i) }],
              },
            ]}
          />
        ))}

        {/* The pill, with the bright circle its icon sits in. */}
        <Animated.View
          pointerEvents="none"
          style={[styles.pill, { left: g.pad, top: g.pad, width: g.pillW, height: g.pillH, transform: [{ translateX: pillX }] }]}
        >
          <View style={[styles.pillCircle, { left: 5, top: (g.pillH - g.circle) / 2, width: g.circle, height: g.circle }]} />
        </Animated.View>

        {/* The icons, which ride on top of both. */}
        {TABS.map((tab, i) => (
          <Animated.View
            key={tab.name}
            pointerEvents="none"
            style={[
              styles.icon,
              {
                left: g.pad + i * step,
                top,
                width: g.size,
                height: g.size,
                transform: [{ translateX: Animated.add(aside(i), opens[i].interpolate({ inputRange: [0, 1], outputRange: [0, 5 + g.circle / 2 - g.size / 2] })) }],
              },
            ]}
          >
            <MovingIcon name={tab.icon} motion={tab.motion} play={plays[i]} ink={colors.ink} paper={colors.card} />
          </Animated.View>
        ))}

        {/* The names. Each sits where its pill will be and fades in when it is the current tab. */}
        {TABS.map((tab, i) => (
          <Animated.View
            key={tab.name}
            pointerEvents="none"
            style={[
              styles.label,
              {
                left: g.pad + i * step + 5 + g.circle + g.labelGap,
                top: g.pad,
                width: g.labelW,
                height: g.pillH,
                opacity: opens[i],
                transform: [{ translateX: opens[i].interpolate({ inputRange: [0, 1], outputRange: [-8, 0] }) }],
              },
            ]}
          >
            <T size={g.font} weight="semibold" color={colors.onPill} numberOfLines={1}>
              {tab.label}
            </T>
          </Animated.View>
        ))}

        {/* What is pressed: one see-through button over each tab. */}
        <BarContext.Provider value={context}>{children}</BarContext.Provider>

        {/* Invisible copies of the names, only there to measure how wide they are. */}
        <View style={styles.measure} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {TABS.map((tab, i) => (
            <T
              key={tab.name}
              size={15}
              weight="semibold"
              numberOfLines={1}
              onLayout={(e) => {
                const w = Math.ceil(e.nativeEvent.layout.width) + 1;
                setWidths((old) => (old[i] === w ? old : old.map((x, j) => (j === i ? w : x))));
              }}
            >
              {tab.label}
            </T>
          ))}
        </View>
      </View>
    </View>
  );
}

type TabButtonProps = TabTriggerSlotProps & { index: number; label: string };

const TabButton = forwardRef<View, TabButtonProps>(function TabButton({ index, label, isFocused, style, ...props }, ref) {
  const bar = useContext(BarContext);
  const setActive = bar?.setActive;
  // Tells the bar which tab is showing, before the screen is drawn.
  useLayoutEffect(() => {
    if (isFocused) setActive?.(index);
  }, [isFocused, index, setActive]);
  const slot = bar?.slot(index) ?? { left: 0, width: 0 };
  return (
    <Pressable
      ref={ref}
      {...props}
      accessibilityRole="tab"
      accessibilityLabel={label}
      aria-selected={!!isFocused}
      style={{ position: 'absolute', top: 0, bottom: 0, left: slot.left, width: slot.width }}
    />
  );
});

// The tab's icon plus its move. `play` runs from 0 to 1; every move starts
// and ends with the icon exactly where it normally sits.
function MovingIcon({ name, motion, play, ink, paper }: { name: IconName; motion: Motion; play: Animated.Value; ink: string; paper: string }) {
  const styles = useStyles();
  const at = (inputRange: number[], outputRange: number[] | string[]) => play.interpolate({ inputRange, outputRange });

  const transform =
    motion === 'hop'
      ? // Two small hops, the second lower than the first.
        [{ translateY: at([0, 0.28, 0.55, 0.75, 1], [0, -6, 0, -2.5, 0]) }, { scaleY: at([0, 0.28, 0.55, 0.65, 1], [1, 1.06, 0.9, 1, 1]) }]
      : motion === 'wiggle'
        ? // The clipboard is shaken side to side, settling down.
          [{ rotate: at([0, 0.18, 0.4, 0.62, 0.82, 1], ['0deg', '-14deg', '11deg', '-7deg', '3deg', '0deg']) }]
        : motion === 'pop'
          ? // The group swells for a moment.
            [{ scale: at([0, 0.35, 0.65, 1], [1, 1.24, 0.94, 1]) }]
          : motion === 'rise'
            ? // The arrow drops back and climbs up into place.
              [{ translateX: at([0, 0.02, 0.6, 1], [0, -5, 1, 0]) }, { translateY: at([0, 0.02, 0.6, 1], [0, 5, -1, 0]) }]
            : [];

  return (
    <Animated.View style={{ width: 20, height: 20, transform }}>
      <Icon name={name} size={20} color={ink} />
      {motion === 'flip' ? (
        // A copy of the book's right-hand page that turns over onto the left.
        <Animated.View
          pointerEvents="none"
          style={[
            styles.page,
            { opacity: at([0, 0.02, 0.97, 1], [0, 1, 1, 0]), transform: [{ scaleX: at([0, 0.5, 1], [1, 0.03, -1]) }] },
          ]}
        >
          <Svg width={10} height={20} viewBox="12 0 12 24" fill={paper} stroke={ink} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
            <Path d="M12 6c4.5-2 7.5-2 10-.5V19c-2.5-1.5-5.5-1.5-10 .5z" />
          </Svg>
        </Animated.View>
      ) : null}
    </Animated.View>
  );
}

const useStyles = themed((colors) => ({
  page: { position: 'absolute', left: 10, top: 0, width: 10, height: 20, transformOrigin: 'left center' },
  wrap: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  bar: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 999,
    shadowColor: colors.shadow,
    shadowOpacity: 0.14,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 12 },
    elevation: 10,
  },
  round: { position: 'absolute', borderRadius: 999, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.chip },
  pill: { position: 'absolute', borderRadius: 999, backgroundColor: colors.pill },
  pillCircle: { position: 'absolute', borderRadius: 999, backgroundColor: colors.card },
  icon: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  label: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  measure: { position: 'absolute', opacity: 0, left: 0, top: 0, width: 400, alignItems: 'flex-start' },
}));
