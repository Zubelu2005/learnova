// "You're all set": a summary of the setup answers and the way into the app.
// (Saving progress with an email comes here once sign-in is built.)

import { router } from 'expo-router';
import { View } from 'react-native';

import { Icon } from '@/components/Icon';
import { askForFirstSet, setupSummary } from '@/components/Setup';
import { T } from '@/components/Text';
import { Button, Screen } from '@/components/ui';
import { accountsAvailable } from '@/data/account';
import { finishSetup, useAppState } from '@/data/store';
import { themed, useColors } from '@/theme/theme';

export default function SetupDone() {
  const state = useAppState();
  const colors = useColors();
  const styles = useStyles();
  const summary = setupSummary(state);
  const rows: [string, string][] = [
    ['Exams', summary.exams],
    ['Subjects', summary.subjects],
    ['Aiming for', summary.target],
    ['Class', summary.classLevel],
  ];

  // Finishing replaces the whole setup stack with the tabs, so the back
  // button can't return to these screens.
  const enter = (startPractice: boolean) => {
    finishSetup();
    if (startPractice) askForFirstSet();
    if (router.canDismiss()) router.dismissAll();
    router.replace('/');
  };

  return (
    <Screen
      gap={20}
      footer={
        <View style={{ gap: 6 }}>
          <Button title="Start my first set" icon="arrowRight" onPress={() => enter(true)} />
          <Button kind="light" title="Look around first" onPress={() => enter(false)} style={{ borderWidth: 0, backgroundColor: 'transparent' }} height={44} />
        </View>
      }
    >
      <View style={styles.tick}>
        <Icon name="check" size={30} color={colors.deepGreen} strokeWidth={2.4} />
      </View>

      <View style={{ gap: 8 }}>
        <T size={32} lh={38} weight="semibold" style={{ letterSpacing: -0.6 }}>
          You’re all set,{'\n'}
          <T size={32} lh={38} weight="semibold" color={colors.headlineGrey}>
            {state.firstName ?? 'student'}.
          </T>
        </T>
        <T size={14} lh={21} color={colors.muted}>
          Your first plan is ready. It only takes a few minutes.
        </T>
      </View>

      <View style={styles.card}>
        {rows.map(([label, value], i) => (
          <View key={label} style={[styles.row, i > 0 && { borderTopWidth: 1, borderTopColor: colors.border }]}>
            <T size={13} color={colors.muted}>
              {label}
            </T>
            <T size={14} weight="semibold" style={{ flex: 1, textAlign: 'right' }}>
              {value}
            </T>
          </View>
        ))}
      </View>

      <T size={13} lh={19} color={colors.muted}>
        {state.accountId
          ? `Your progress is saved to your account${state.accountEmail ? ` (${state.accountEmail})` : ''}, so it follows you to a new phone.`
          : accountsAvailable
            ? 'Your progress is saved on this phone only. You can add your email any time from your profile.'
            : 'Your progress is saved on this phone.'}
      </T>
    </Screen>
  );
}

const useStyles = themed((colors) => ({
  tick: {
    width: 64,
    height: 64,
    borderRadius: 32,
    marginTop: 24,
    backgroundColor: colors.lime,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    paddingHorizontal: 18,
    paddingVertical: 6,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 24,
  },
  row: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 16, paddingVertical: 12 },
}));
