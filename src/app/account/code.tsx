// Typing in the code that was emailed. A right code signs the student in,
// saves this phone's progress to their account and brings back anything
// the account already holds.
//
// The six boxes are for show. One real text field lies over them, so the
// keyboard, pasting and the phone's "code from Messages/Mail" suggestion
// all work as they do for any text field.

import { router, useLocalSearchParams, useNavigation } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';

import { T } from '@/components/Text';
import { BackButton, Button, Screen } from '@/components/ui';
import { confirmCode, PROBLEM_TEXT, requestCode } from '@/data/account';
import { formatClock } from '@/lib/dates';
import { themed, useColors, useIsDark } from '@/theme/theme';

const WAIT_SECONDS = 60; // the server sends one code a minute at most
const DIGITS = 6;

export default function AccountCodeScreen() {
  const params = useLocalSearchParams<{ email?: string; mode?: string; from?: string }>();
  const email = params.email ?? '';
  const signingIn = params.mode === 'signin';
  const colors = useColors();
  const styles = useStyles();
  const dark = useIsDark();
  const [code, setCode] = useState('');
  const [focused, setFocused] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [wait, setWait] = useState(WAIT_SECONDS);
  const navigation = useNavigation();
  const input = useRef<TextInput>(null);
  // The last code that was sent off by itself, so it isn't sent twice.
  const tried = useRef('');

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const confirm = async (value = code) => {
    if (busy || value.length < DIGITS) return;
    tried.current = value;
    setBusy(true);
    setProblem(null);
    setNote(null);
    const result = await confirmCode(email, value);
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

  const type = (text: string) => {
    const next = text.replace(/\D/g, '').slice(0, DIGITS);
    setCode(next);
    // The sixth digit sends the code by itself, once.
    if (next.length === DIGITS && next !== tried.current) void confirm(next);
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

  // The box the next digit will go into.
  const at = Math.min(code.length, DIGITS - 1);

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
          We sent a 6-digit code to{' '}
          <T size={14} lh={21} weight="semibold">
            {email}
          </T>
          . It works for one hour.
        </T>
      </View>

      <Pressable onPress={() => input.current?.focus()} style={styles.boxes} accessible={false}>
        {Array.from({ length: DIGITS }, (_, i) => (
          <View key={i} style={[styles.box, focused && i === at && styles.boxOn, problem && !focused ? styles.boxWrong : null]}>
            <T size={24} weight="bold" style={{ fontVariant: ['tabular-nums'] }}>
              {code[i] ?? ''}
            </T>
          </View>
        ))}
        <TextInput
          ref={input}
          value={code}
          onChangeText={type}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          accessibilityLabel="The code from the email"
          keyboardType="number-pad"
          inputMode="numeric"
          autoComplete="one-time-code"
          textContentType="oneTimeCode"
          autoFocus
          // The caret stays after the last digit wherever the field is tapped.
          selection={{ start: code.length, end: code.length }}
          cursorColor="transparent"
          selectionHandleColor="transparent"
          returnKeyType="done"
          keyboardAppearance={dark ? 'dark' : 'light'}
          onSubmitEditing={() => confirm()}
          style={styles.field}
        />
      </Pressable>

      <Button title={busy ? 'Checking…' : 'Confirm'} onPress={() => confirm()} disabled={busy || code.length < DIGITS} />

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
          {wait > 0 ? (
            <>
              {' '}
              You can ask for a new code in{' '}
              <T size={14} lh={21} weight="semibold" style={{ fontVariant: ['tabular-nums'] }}>
                {formatClock(wait)}
              </T>
              .
            </>
          ) : null}
        </T>
        {wait > 0 ? null : (
          <Pressable accessibilityRole="button" onPress={sendAgain} hitSlop={8} style={styles.link}>
            <T size={14} weight="semibold" color={colors.link}>
              Send a new code
            </T>
          </Pressable>
        )}
        <Pressable accessibilityRole="button" onPress={() => router.back()} hitSlop={8} style={styles.link}>
          <T size={14} weight="semibold" color={colors.link}>
            Use a different email
          </T>
        </Pressable>
      </View>
    </Screen>
  );
}

const useStyles = themed((colors) => ({
  boxes: { flexDirection: 'row', gap: 8 },
  box: {
    flex: 1,
    maxWidth: 64,
    height: 60,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: 14,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxOn: { borderWidth: 2, borderColor: colors.green },
  boxWrong: { borderColor: colors.wrong },
  // The real text field: over the boxes, and see-through.
  field: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, opacity: 0.02, color: 'transparent', fontSize: 16 },
  link: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' },
}));
