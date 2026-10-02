// Typing in the code that was emailed. A right code signs the student in,
// saves this phone's progress to their account and brings back anything
// the account already holds.

import { router, useLocalSearchParams, useNavigation } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { T } from '@/components/Text';
import { BackButton, Button, Screen } from '@/components/ui';
import { confirmCode, PROBLEM_TEXT, requestCode } from '@/data/account';
import { colors, fonts } from '@/theme/tokens';

const WAIT_SECONDS = 60; // the server sends one code a minute at most
const MIN_DIGITS = 6;

export default function AccountCodeScreen() {
  const params = useLocalSearchParams<{ email?: string; mode?: string; from?: string }>();
  const email = params.email ?? '';
  const signingIn = params.mode === 'signin';
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [wait, setWait] = useState(WAIT_SECONDS);
  const navigation = useNavigation();

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const confirm = async () => {
    if (busy || code.length < MIN_DIGITS) return;
    setBusy(true);
    setProblem(null);
    setNote(null);
    const result = await confirmCode(email, code);
    if (!result.ok) {
      setBusy(false);
      setProblem(PROBLEM_TEXT[result.problem]);
      return;
    }
    // The student went back while the code was being checked. They are
    // signed in; there is nothing here to close.
    if (!navigation.isFocused()) return;
    // The email and code screens are closed, so "back" can't return to them.
    if (params.from === 'setup') {
      if (router.canDismiss()) router.dismiss();
      router.replace('/setup/done');
    } else if (params.from === 'profile' && !result.needsSetup) {
      router.dismissTo('/profile');
    } else {
      // From Welcome: the tabs send a student with no name or setup to those steps.
      if (router.canDismiss()) router.dismissAll();
      router.replace('/');
    }
  };

  const sendAgain = async () => {
    if (wait > 0 || busy) return;
    setProblem(null);
    setNote(null);
    setWait(WAIT_SECONDS);
    const failed = await requestCode(email, !signingIn);
    if (failed) setProblem(PROBLEM_TEXT[failed]);
    else setNote('A new code is on its way.');
  };

  return (
    <Screen gap={20}>
      <View style={{ flexDirection: 'row' }}>
        <BackButton label="Use a different email" fallback="/" />
      </View>

      <View style={{ gap: 8 }}>
        <T size={30} lh={36} weight="semibold" style={{ letterSpacing: -0.6 }} accessibilityRole="header">
          Enter the code
        </T>
        <T size={14} lh={21} color={colors.muted}>
          We sent a code to{' '}
          <T size={14} lh={21} weight="semibold">
            {email}
          </T>
          . It works for one hour.
        </T>
      </View>

      <TextInput
        value={code}
        onChangeText={(t) => setCode(t.replace(/\D/g, '').slice(0, 10))}
        placeholder="000000"
        placeholderTextColor="#B9C6AF"
        accessibilityLabel="The code from the email"
        keyboardType="number-pad"
        inputMode="numeric"
        autoComplete="one-time-code"
        textContentType="oneTimeCode"
        autoFocus
        maxLength={10}
        returnKeyType="done"
        onSubmitEditing={confirm}
        style={styles.code}
      />

      <Button title={busy ? 'Checking…' : 'Confirm'} onPress={confirm} disabled={busy || code.length < MIN_DIGITS} />

      {problem ? (
        <T size={13} lh={19} color={colors.wrongText} accessibilityLiveRegion="polite">
          {problem}
        </T>
      ) : null}
      {note ? (
        <T size={13} lh={19} color={colors.correctText} accessibilityLiveRegion="polite">
          {note}
        </T>
      ) : null}

      <View style={{ gap: 4 }}>
        <T size={14} lh={21} color={colors.muted}>
          Didn’t get it? Check your spam folder.
          {wait > 0 ? ` You can ask for a new code in ${wait} seconds.` : ''}
        </T>
        {wait > 0 ? null : (
          <Pressable accessibilityRole="button" onPress={sendAgain} hitSlop={8} style={styles.link}>
            <T size={14} weight="semibold" color={colors.green}>
              Send a new code
            </T>
          </Pressable>
        )}
        <Pressable accessibilityRole="button" onPress={() => router.back()} hitSlop={8} style={styles.link}>
          <T size={14} weight="semibold" color={colors.green}>
            Use a different email
          </T>
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  code: {
    height: 64,
    borderWidth: 2,
    borderColor: colors.green,
    borderRadius: 14,
    paddingHorizontal: 14,
    backgroundColor: colors.card,
    fontFamily: fonts.bold,
    fontSize: 28,
    letterSpacing: 8,
    textAlign: 'center',
    color: colors.ink,
  },
  link: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' },
});
