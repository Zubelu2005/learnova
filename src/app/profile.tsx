// Profile: change your name or your setup answers (exams, subjects, target
// school, class), save your progress to an account, sign out, or erase
// everything on this phone and start again.

import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Logo } from '@/components/Logo';
import { setupSummary } from '@/components/Setup';
import { Dialog } from '@/components/Sheet';
import { T } from '@/components/Text';
import { BackButton, Button, Card, Screen, TitlePill, TopBar } from '@/components/ui';
import { accountsAvailable, signOut, syncAccount, useAccount } from '@/data/account';
import { hasUnsaved, resetAll, retryRefused, setFirstName, useAppState } from '@/data/store';
import { colors, fonts } from '@/theme/tokens';

export default function ProfileScreen() {
  const state = useAppState();
  const [name, setName] = useState(state.firstName ?? '');
  const [confirm, setConfirm] = useState(false);
  const account = useAccount();
  const [leaving, setLeaving] = useState<'ask' | 'unsaved' | 'busy' | null>(null);
  const hasAccount = !!state.accountId;

  // Back to the tabs, which send a student with no name to Welcome.
  const toWelcome = () => {
    if (router.canDismiss()) router.dismissAll();
    else router.replace('/welcome');
  };

  const leave = async (anyway: boolean) => {
    setLeaving('busy');
    const result = await signOut(anyway);
    if (result === 'unsaved') {
      setLeaving('unsaved');
      return;
    }
    setLeaving(null);
    toWelcome();
  };
  const changed = name.trim().length > 0 && name.trim() !== state.firstName;
  const summary = setupSummary(state);
  const setup: { label: string; value: string; step: string }[] = [
    { label: 'Exams', value: summary.exams, step: 'exams' },
    { label: 'Subjects', value: summary.subjects, step: 'subjects' },
    { label: 'Aiming for', value: summary.target, step: 'target' },
    { label: 'Class', value: summary.classLevel, step: 'about' },
  ];

  return (
    <Screen>
      <TopBar left={<BackButton />} title={<TitlePill title="Profile" />} />

      <Card>
        <T size={16} weight="bold" nativeID="profile-name-label">
          Your first name
        </T>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Your first name"
          placeholderTextColor={colors.headlineGrey}
          accessibilityLabel="Your first name"
          accessibilityLabelledBy="profile-name-label"
          autoCapitalize="words"
          maxLength={40}
          returnKeyType="done"
          onSubmitEditing={() => changed && setFirstName(name)}
          style={styles.input}
        />
        <Button title={changed ? 'Save name' : 'Saved'} onPress={() => setFirstName(name)} disabled={!changed} height={46} />
      </Card>

      <Card style={{ gap: 0, paddingVertical: 8 }}>
        {setup.map((row, i) => (
          <Pressable
            key={row.step}
            accessibilityRole="button"
            accessibilityLabel={`${row.label}: ${row.value}. Change`}
            onPress={() => router.push({ pathname: `/setup/${row.step}`, params: { edit: '1' } } as never)}
            style={({ pressed }) => [styles.setupRow, i > 0 && { borderTopWidth: 1, borderTopColor: colors.border }, pressed && { opacity: 0.7 }]}
          >
            <View style={{ flex: 1, gap: 2 }}>
              <T size={12} weight="semibold" color={colors.muted}>
                {row.label}
              </T>
              <T size={15} weight="semibold">
                {row.value}
              </T>
            </View>
            <T size={13} weight="semibold" color={colors.green}>
              Change
            </T>
          </Pressable>
        ))}
      </Card>

      {accountsAvailable ? (
        hasAccount ? (
          <Card>
            <T size={16} weight="bold">
              Your account
            </T>
            <T size={14} lh={20}>
              {state.accountEmail ?? 'Signed in'}
            </T>
            {state.refusedAnswers > 0 && !account.signInEnded ? (
              <View style={styles.notice}>
                <T size={13} lh={19} color={colors.wrongText}>
                  {state.refusedAnswers === 1 ? '1 answer' : `${state.refusedAnswers} answers`} couldn’t be saved to your account, so{' '}
                  {state.refusedAnswers === 1 ? 'it is' : 'they are'} on this phone only.
                </T>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    retryRefused();
                    void syncAccount();
                  }}
                  hitSlop={8}
                  style={styles.noticeLink}
                >
                  <T size={13} weight="semibold" color={colors.green}>
                    Try saving again
                  </T>
                </Pressable>
              </View>
            ) : null}
            <T size={13} lh={19} color={colors.muted}>
              {account.signInEnded
                ? 'You’ve been signed out, so new practice isn’t being saved to your account. Sign in again to carry on saving.'
                : !state.historyPulled
                  ? 'Fetching your saved progress. It appears here as soon as you’re online.'
                  : hasUnsaved(state)
                    ? 'Some of your latest practice is waiting to be saved. It goes up as soon as you’re online.'
                    : state.refusedAnswers > 0
                      ? 'The rest of your progress is saved to your account.'
                      : 'Everything is saved to your account. Sign in with this email on a new phone to get it back.'}
            </T>
            {account.signInEnded ? (
              <Button
                title="Sign in again"
                onPress={() => router.push({ pathname: '/account/email', params: { mode: 'signin', from: 'profile', email: state.accountEmail ?? '' } })}
                height={46}
              />
            ) : null}
            <Button kind="light" title="Sign out" onPress={() => setLeaving('ask')} height={46} />
          </Card>
        ) : (
          <Card>
            <T size={16} weight="bold">
              Save your progress
            </T>
            <T size={13} lh={19} color={colors.muted}>
              Your progress is on this phone only. Add your email so it is safe if you change or lose your phone.
            </T>
            <Button title="Add my email" onPress={() => router.push({ pathname: '/account/email', params: { mode: 'save', from: 'profile' } })} height={46} />
            <Button
              kind="light"
              title="I already have an account"
              onPress={() => router.push({ pathname: '/account/email', params: { mode: 'signin', from: 'profile' } })}
              height={46}
            />
          </Card>
        )
      ) : null}

      <Card>
        <T size={16} weight="bold">
          Start again
        </T>
        <T size={13} lh={19} color={colors.muted}>
          {hasAccount
            ? 'Erases everything from this phone and signs you out. Progress already saved to your account stays there.'
            : 'Erases your name, your setup, practice history, streak and mocks from this phone, and takes you back to the welcome screen.'}
        </T>
        <Button kind="light" title="Erase everything on this phone" onPress={() => setConfirm(true)} height={46} />
      </Card>

      <View style={styles.about}>
        <Logo size={28} />
        <T size={13} color={colors.muted}>
          Learnova · test version
        </T>
      </View>

      <Dialog visible={confirm} onClose={() => setConfirm(false)}>
        <T size={19} weight="bold">
          Erase everything?
        </T>
        <T size={14} lh={21} color={colors.muted}>
          {hasAccount
            ? 'This phone will be cleared and you will be signed out. Practice that hasn’t been saved to your account yet will be lost.'
            : 'Your practice history, streak and mock results on this phone will be deleted. This can’t be undone.'}
        </T>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Button kind="light" title="Keep it" onPress={() => setConfirm(false)} style={{ flex: 1 }} height={48} />
          <Button
            title="Erase"
            onPress={async () => {
              setConfirm(false);
              // With an account, erasing also signs out; otherwise the saved
              // progress would simply come back.
              if (hasAccount) await signOut(true);
              else await resetAll();
              toWelcome();
            }}
            style={{ flex: 1 }}
            height={48}
          />
        </View>
      </Dialog>

      <Dialog visible={leaving !== null} onClose={() => (leaving === 'busy' ? undefined : setLeaving(null))}>
        <T size={19} weight="bold">
          {leaving === 'unsaved' ? 'Some practice isn’t saved yet' : 'Sign out?'}
        </T>
        <T size={14} lh={21} color={colors.muted}>
          {leaving === 'unsaved'
            ? 'Some practice on this phone isn’t in your account, probably because you’re offline. Connect to the internet and try again, or sign out anyway and lose it.'
            : 'This phone will be cleared. Your progress stays in your account, and comes back when you sign in again.'}
        </T>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Button kind="light" title="Stay signed in" onPress={() => setLeaving(null)} disabled={leaving === 'busy'} style={{ flex: 1 }} height={48} />
          <Button
            title={leaving === 'busy' ? 'Signing out…' : leaving === 'unsaved' ? 'Sign out anyway' : 'Sign out'}
            onPress={() => leave(leaving === 'unsaved')}
            disabled={leaving === 'busy'}
            style={{ flex: 1 }}
            height={48}
          />
        </View>
      </Dialog>
    </Screen>
  );
}

const styles = StyleSheet.create({
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: 14,
    paddingHorizontal: 14,
    fontFamily: fonts.medium,
    fontSize: 16,
    color: colors.ink,
  },
  notice: { gap: 2 },
  noticeLink: { minHeight: 36, justifyContent: 'center', alignSelf: 'flex-start' },
  setupRow: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingVertical: 10 },
  about: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 8 },
});
