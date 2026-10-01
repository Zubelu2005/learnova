// The floating pill nav bar from the design: the current tab is a dark pill
// with its name, the others are round icon buttons. Changing tab slides the
// pill open on the new tab and closed on the old one, and the new screen
// fades in.

import {
  defaultTabsSlotRender,
  TabList,
  TabSlot,
  TabTrigger,
  Tabs,
  type TabListProps,
  type TabTriggerSlotProps,
} from 'expo-router/ui';
import { forwardRef, useEffect, useLayoutEffect, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/components/Icon';
import { T } from '@/components/Text';
import { colors } from '@/theme/tokens';

const PILL_MS = 280;
const SCREEN_MS = 220;
const ease = Easing.bezier(0.2, 0.8, 0.2, 1);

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
            <TabButton icon="home" label="Today" />
          </TabTrigger>
          <TabTrigger name="subjects" href="/subjects" asChild>
            <TabButton icon="book" label="Subjects" />
          </TabTrigger>
          <TabTrigger name="mocks" href="/mocks" asChild>
            <TabButton icon="clipboard" label="Mocks" />
          </TabTrigger>
          <TabTrigger name="groups" href="/groups" asChild>
            <TabButton icon="users" label="Groups" />
          </TabTrigger>
          <TabTrigger name="progress" href="/progress" asChild>
            <TabButton icon="trend" label="Progress" />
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
    // The web has no native animation driver, so it runs in JavaScript there.
    const anim = Animated.timing(shown, { toValue: 1, duration: SCREEN_MS, easing: ease, useNativeDriver: Platform.OS !== 'web' });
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

type TabButtonProps = TabTriggerSlotProps & { icon: IconName; label: string };

const LABEL_GAP = 10;

const TabButton = forwardRef<View, TabButtonProps>(function TabButton({ icon, label, isFocused, ...props }, ref) {
  const reduced = useReducedMotion();
  // 0 = round icon button, 1 = open pill with the tab's name.
  const [open] = useState(() => new Animated.Value(isFocused ? 1 : 0));
  const [labelWidth, setLabelWidth] = useState(0);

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
      accessibilityState={{ selected: isFocused }}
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
          <Icon name={icon} size={20} color={colors.pill} />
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

const styles = StyleSheet.create({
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
