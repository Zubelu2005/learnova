// Welcome: the first screen a new student sees. They give a first name and
// move on to the setup steps (exams, subjects, target school, about you).

import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';

import type { IconName } from '@/components/Icon';
import { Logo } from '@/components/Logo';
import { T } from '@/components/Text';
import { Bubble, Button, Screen } from '@/components/ui';
import { accountsAvailable } from '@/data/account';
import { setFirstName, useAppState } from '@/data/store';
import { themed, useColors, type Palette } from '@/theme/theme';
import { fonts } from '@/theme/tokens';

const points = (colors: Palette): { icon: IconName; tint: string; ink: string; text: string }[] => [
  { icon: 'bulb', tint: colors.amber, ink: colors.amberInk, text: 'Every answer explained the moment you check it' },
  { icon: 'clipboard', tint: colors.lavender, ink: colors.lavenderInk, text: 'Timed mocks that look like the real CBT' },
  { icon: 'flame', tint: colors.peach, ink: colors.peachInk, text: 'A short plan each day and a streak to keep' },
];

export default function WelcomeScreen() {
  const state = useAppState();
  const [name, setName] = useState('');
  const colors = useColors();
  const styles = useStyles();

  // Once there is a name, this student has been welcomed already.
  if (state.firstName) return <Redirect href={state.setupDone ? '/' : '/setup/exams'} />;

  const save = () => {
    if (name.trim()) setFirstName(name);
  };

  return (
    <Screen gap={22}>
      <View style={styles.brand}>
        <Logo size={64} />
        <T size={30} weight="semibold" style={{ letterSpacing: -0.9 }}>
          Learnova
        </T>
      </View>

      <View style={{ gap: 10 }}>
        <T size={32} lh={38} weight="semibold" style={{ letterSpacing: -0.6 }}>
          Get exam-ready,{'\n'}
          <T size={32} lh={38} weight="semibold" color={colors.headlineGrey}>
            one day at a time.
          </T>
        </T>
        <T size={15} lh={22} color={colors.muted}>
          Practise for JAMB, WAEC and NECO, even without data.
        </T>
      </View>

      <View style={styles.form}>
        <T size={16} weight="bold" nativeID="welcome-name-label">
          What should we call you?
        </T>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Your first name"
          placeholderTextColor={colors.headlineGrey}
          accessibilityLabel="Your first name"
          accessibilityLabelledBy="welcome-name-label"
          autoCapitalize="words"
          autoComplete="given-name"
          maxLength={40}
          returnKeyType="done"
          onSubmitEditing={save}
          style={styles.input}
        />
        <Button title="Get started" icon="arrowRight" onPress={save} disabled={!name.trim()} />
        {accountsAvailable ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push({ pathname: '/account/email', params: { mode: 'signin' } })}
            style={styles.haveAccount}
          >
            <T size={14} weight="semibold" color={colors.green}>
              I already have an account
            </T>
          </Pressable>
        ) : null}
      </View>

      <View style={{ gap: 12 }}>
        {points(colors).map((p) => (
          <View key={p.text} style={styles.point}>
            <Bubble icon={p.icon} tint={p.tint} ink={p.ink} size={36} />
            <T size={14} lh={20} color={colors.inkSoft} style={{ flex: 1 }}>
              {p.text}
            </T>
          </View>
        ))}
      </View>
    </Screen>
  );
}

const useStyles = themed((colors) => ({
  brand: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 12 },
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
  haveAccount: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  point: { flexDirection: 'row', alignItems: 'center', gap: 12 },
}));
