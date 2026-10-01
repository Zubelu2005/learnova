// The floating pill nav bar from the design: the current tab is a dark pill
// with its name, the others are round icon buttons.

import { TabList, TabSlot, TabTrigger, Tabs, type TabListProps, type TabTriggerSlotProps } from 'expo-router/ui';
import { forwardRef } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/components/Icon';
import { T } from '@/components/Text';
import { colors } from '@/theme/tokens';

export default function TabLayout() {
  return (
    <Tabs>
      <TabSlot />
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

const TabButton = forwardRef<View, TabButtonProps>(function TabButton({ icon, label, isFocused, ...props }, ref) {
  return (
    <Pressable
      ref={ref}
      {...props}
      accessibilityRole="tab"
      accessibilityLabel={label}
      accessibilityState={{ selected: isFocused }}
      style={({ pressed }) => [isFocused ? styles.active : styles.idle, pressed && { opacity: 0.8 }]}
    >
      {isFocused ? (
        <>
          <View style={styles.activeIcon}>
            <Icon name={icon} size={20} color={colors.pill} />
          </View>
          <T size={15} weight="semibold" color="#FFFFFF">
            {label}
          </T>
        </>
      ) : (
        <Icon name={icon} size={20} />
      )}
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
  active: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 52,
    paddingLeft: 6,
    paddingRight: 16,
    borderRadius: 999,
    backgroundColor: colors.pill,
  },
  activeIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  idle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.chip,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
