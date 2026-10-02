// The floating pill nav bar from the design: the current tab is a dark pill
// with its name, the others are round icon buttons. Changing tab slides the
// pill open on the new tab and closed on the old one, the new screen fades
// in, and the tab's icon does a small move of its own (the home icon hops,
// the book turns a page, and so on).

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
import { forwardRef, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { Icon, type IconName } from '@/components/Icon';
import { T } from '@/components/Text';
import { useAppState } from '@/data/store';
import { colors } from '@/theme/tokens';

const PILL_MS = 280;
const SCREEN_MS = 220;
const ICON_MS = 620;
const ICON_DELAY_MS = 90;
const ease = Easing.bezier(0.2, 0.8, 0.2, 1);
// The web has no native animation driver, so animations run in JavaScript there.
const NATIVE = Platform.OS !== 'web';

// What each tab's icon does when its tab opens.
type Motion = 'hop' | 'flip' | 'wiggle' | 'pop' | 'rise';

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
            { ...descriptor, render: () => <FadeIn active={options.isFocused}>{descriptor.render()}</FadeIn> },
            options,
          )
        }
      />
      <TabList asChild>
        <PillBar>
          <TabTrigger name="index" href="/" asChild>
            <TabButton icon="home" motion="hop" label="Today" />
          </TabTrigger>
          <TabTrigger name="subjects" href="/subjects" asChild>
            <TabButton icon="book" motion="flip" label="Subjects" />
          </TabTrigger>
          <TabTrigger name="mocks" href="/mocks" asChild>
            <TabButton icon="clipboard" motion="wiggle" label="Mocks" />
          </TabTrigger>
          <TabTrigger name="groups" href="/groups" asChild>
            <TabButton icon="users" motion="pop" label="Groups" />
          </TabTrigger>
          <TabTrigger name="progress" href="/progress" asChild>
            <TabButton icon="trend" motion="rise" label="Progress" />
          </TabTrigger>
        </PillBar>
      </TabList>
    </Tabs>
  );
}

// Fades a tab's screen in, rising a few pixels, each time it becomes the
// current tab.
function FadeIn({ active, children }: { active: boolean; children: ReactNode }) {
  const reduced = useReducedMotion();
  const [shown] = useState(() => new Animated.Value(1));
  useLayoutEffect(() => {
    if (!active || reduced) {
      shown.setValue(1); // never leave a screen half-faded
      return;
    }
    shown.setValue(0);
    const anim = Animated.timing(shown, { toValue: 1, duration: SCREEN_MS, easing: ease, useNativeDriver: NATIVE });
    anim.start();
    return () => anim.stop();
  }, [active, reduced, shown]);
  return (
    <Animated.View
      style={{
        flex: 1,
        opacity: shown,
        transform: [{ translateY: shown.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }],
      }}
    >
      {children}
    </Animated.View>
  );
}

function PillBar({ children, style, ...props }: TabListProps) {
  const insets = useSafeAreaInsets();
  return (
    <View {...props} style={[styles.wrap, { bottom: 12 + insets.bottom }]} pointerEvents="box-none">
      <View style={styles.bar} accessibilityRole="tablist">
        {children}
      </View>
    </View>
  );
}

type TabButtonProps = TabTriggerSlotProps & { icon: IconName; label: string; motion: Motion };

const LABEL_GAP = 10;

const TabButton = forwardRef<View, TabButtonProps>(function TabButton({ icon, label, motion, isFocused, ...props }, ref) {
  const reduced = useReducedMotion();
  // 0 = round icon button, 1 = open pill with the tab's name.
  const [open] = useState(() => new Animated.Value(isFocused ? 1 : 0));
  const [labelWidth, setLabelWidth] = useState(0);

  // Runs 0 -> 1 once each time this tab is opened, to play the icon's move.
  const [play] = useState(() => new Animated.Value(0));
  const wasFocused = useRef(isFocused);
  useEffect(() => {
    const opened = isFocused && !wasFocused.current;
    wasFocused.current = isFocused;
    if (!opened || reduced) return;
    play.setValue(0);
    const anim = Animated.timing(play, {
      toValue: 1,
      duration: ICON_MS,
      delay: ICON_DELAY_MS,
      easing: Easing.linear, // the timing lives in each move's keyframes
      useNativeDriver: NATIVE,
    });
    anim.start(() => play.setValue(0));
    return () => anim.stop();
  }, [isFocused, play, reduced]);

  useEffect(() => {
    const anim = Animated.timing(open, {
      toValue: isFocused ? 1 : 0,
      duration: reduced ? 0 : PILL_MS,
      easing: ease,
      useNativeDriver: false, // width and colours can't use the native driver
    });
    anim.start();
    return () => anim.stop();
  }, [isFocused, open, reduced]);

  const between = (from: number | string, to: number | string) =>
    open.interpolate({ inputRange: [0, 1], outputRange: [from, to] as number[] | string[] });

  return (
    <Pressable
      ref={ref}
      {...props}
      accessibilityRole="tab"
      accessibilityLabel={label}
      aria-selected={isFocused}
      style={({ pressed }) => pressed && { opacity: 0.8 }}
    >
      <Animated.View
        style={[
          styles.button,
          {
            height: between(48, 52),
            paddingLeft: between(3, 5),
            paddingRight: between(3, 16),
            backgroundColor: between(colors.chip, colors.pill),
            borderColor: between(colors.border, colors.pill),
          },
        ]}
      >
        <Animated.View style={[styles.iconCircle, { backgroundColor: between('rgba(255,255,255,0)', 'rgba(255,255,255,1)') }]}>
          <MovingIcon name={icon} motion={motion} play={play} />
        </Animated.View>
        <Animated.View style={{ width: between(0, labelWidth + LABEL_GAP), opacity: open, overflow: 'hidden' }}>
          <T size={15} weight="semibold" color="#FFFFFF" numberOfLines={1} style={{ width: labelWidth, marginLeft: LABEL_GAP }}>
            {label}
          </T>
        </Animated.View>
      </Animated.View>
      {/* Invisible copy of the label, only there to measure how wide it is. */}
      <View style={styles.measure} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <T size={15} weight="semibold" numberOfLines={1} onLayout={(e) => setLabelWidth(Math.ceil(e.nativeEvent.layout.width) + 1)}>
          {label}
        </T>
      </View>
    </Pressable>
  );
});

// The tab's icon plus its move. `play` runs from 0 to 1; every move starts
// and ends with the icon exactly where it normally sits.
function MovingIcon({ name, motion, play }: { name: IconName; motion: Motion; play: Animated.Value }) {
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
      <Icon name={name} size={20} color={colors.pill} />
      {motion === 'flip' ? (
        // A copy of the book's right-hand page that turns over onto the left.
        <Animated.View
          pointerEvents="none"
          style={[
            styles.page,
            { opacity: at([0, 0.02, 0.97, 1], [0, 1, 1, 0]), transform: [{ scaleX: at([0, 0.5, 1], [1, 0.03, -1]) }] },
          ]}
        >
          <Svg width={10} height={20} viewBox="12 0 12 24" fill="#FFFFFF" stroke={colors.pill} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
            <Path d="M12 6c4.5-2 7.5-2 10-.5V19c-2.5-1.5-5.5-1.5-10 .5z" />
          </Svg>
        </Animated.View>
      ) : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  page: { position: 'absolute', left: 10, top: 0, width: 10, height: 20, transformOrigin: 'left center' },
  wrap: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    padding: 6,
    minHeight: 66, // stays put while the buttons change height
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 999,
    shadowColor: colors.ink,
    shadowOpacity: 0.14,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 12 },
    elevation: 10,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 999,
    borderWidth: 1,
    overflow: 'hidden',
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  measure: { position: 'absolute', opacity: 0, left: 0, top: 0, width: 200, alignItems: 'flex-start' },
});
