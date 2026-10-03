// Asking for the student's email, to save their progress (a new account)
// or to sign back in (an account they already have). Either way they are
// emailed a short code, so there is no password.

import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { T } from '@/components/Text';
import { BackButton, Button, Screen } from '@/components/ui';
import { accountsAvailable, PROBLEM_TEXT, requestCode } from '@/data/account';
import { useAppState } from '@/data/store';
import { themed, useColors } from '@/theme/theme';
import { fonts } from '@/theme/tokens';

const looksLikeEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.trim());

export default function AccountEmailScreen() {
  const params = useLocalSearchParams<{ mode?: string; from?: string; email?: string }>();
  const signingIn = params.mode === 'signin';
  const fromSetup = params.from === 'setup';
  const [email, setEmail] = useState(params.email ?? '');
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const state = useAppState();
  const colors = useColors();
  const styles = useStyles();
  // A phone used without an account, now signing in to an existing one.
  const addsPractice = !state.accountId && state.answers.length > 0;

  const send = async () => {
    if (busy || !looksLikeEmail(email)) return;
    setBusy(true);
    setProblem(null);
    const failed = await requestCode(email, !signingIn);
    setBusy(false);
    if (failed) {
      setProblem(PROBLEM_TEXT[failed]);
      return;
    }
    router.push({ pathname: '/account/code', params: { email: email.trim().toLowerCase(), mode: signingIn ? 'signin' : 'save', from: params.from ?? '' } });
  };

  return (
    <Screen gap={20}>
      <View style={styles.header}>
        <BackButton fallback="/" />
        {fromSetup ? (
          <Pressable accessibilityRole="button" onPress={() => router.replace('/setup/done')} hitSlop={10} style={styles.skip}>
            <T size={14} weight="semibold" color={colors.green}>
              Not now
            </T>
          </Pressable>
        ) : null}
      </View>

      {signingIn ? null : (
        <View style={styles.badge}>
          <Icon name="shield" size={26} color={colors.deepGreen} />
        </View>
      )}

      <View style={{ gap: 8 }}>
        <T size={30} lh={36} weight="semibold" style={{ letterSpacing: -0.6 }} accessibilityRole="header">
          {signingIn ? 'Welcome back.' : 'Save your progress'}
        </T>
        <T size={14} lh={21} color={colors.muted}>
          {signingIn
            ? 'Enter the email you signed up with and we’ll send you a code. Your streak and results come back with you.'
            : 'Add your email so your streak and results are safe if you change or lose your phone.'}
        </T>
      </View>

      {accountsAvailable ? (
        <View style={styles.form}>
          <T size={16} weight="bold" nativeID="account-email-label">
            Email address
          </T>
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            placeholderTextColor={colors.headlineGrey}
            accessibilityLabel="Email address"
            accessibilityLabelledBy="account-email-label"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            keyboardType="email-address"
            inputMode="email"
            returnKeyType="send"
            onSubmitEditing={send}
            style={styles.input}
          />
          <Button title={busy ? 'Sending…' : 'Send me a code'} icon={busy ? undefined : 'arrowRight'} onPress={send} disabled={busy || !looksLikeEmail(email)} />
          {problem ? (
            <T size={13} lh={19} color={colors.wrongText} accessibilityLiveRegion="polite">
              {problem}
            </T>
          ) : (
            <T size={12} lh={18} color={colors.muted}>
              No password to remember. We email you a 6-digit code each time you sign in.
            </T>
          )}
        </View>
      ) : (
        <T size={14} lh={21} color={colors.muted}>
          Accounts aren’t switched on in this copy of the app yet.
        </T>
      )}

      {signingIn ? (
        addsPractice ? (
          <T size={13} lh={19} color={colors.muted} center>
            The practice already on this phone will be added to that account. Its saved subjects and exams replace the ones chosen here.
          </T>
        ) : null
      ) : (
        <T size={13} lh={19} color={colors.muted} center>
          You can keep practising without an account. Your progress then stays on this phone only.
        </T>
      )}
    </Screen>
  );
}

const useStyles = themed((colors) => ({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  skip: { height: 44, justifyContent: 'center', paddingHorizontal: 6 },
  badge: { width: 56, height: 56, borderRadius: 28, backgroundColor: colors.lime, alignItems: 'center', justifyContent: 'center' },
  form: {
    gap: 12,
    padding: 18,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 24,
  },
  input: {
    height: 52,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: 14,
    paddingHorizontal: 14,
    fontFamily: fonts.medium,
    fontSize: 16,
    color: colors.ink,
  },
}));
