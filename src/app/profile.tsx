// Profile: change your name, or erase everything on this phone and start
// again (handy when one phone is shared, or when testing).

import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { Logo } from '@/components/Logo';
import { Dialog } from '@/components/Sheet';
import { T } from '@/components/Text';
import { BackButton, Button, Card, Screen, TitlePill, TopBar } from '@/components/ui';
import { resetAll, setFirstName, useAppState } from '@/data/store';
import { colors, fonts } from '@/theme/tokens';

export default function ProfileScreen() {
  const state = useAppState();
  const [name, setName] = useState(state.firstName ?? '');
  const [confirm, setConfirm] = useState(false);
  const changed = name.trim().length > 0 && name.trim() !== state.firstName;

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

      <Card>
        <T size={16} weight="bold">
          Start again
        </T>
        <T size={13} lh={19} color={colors.muted}>
          Erases your name, practice history, streak and mocks from this phone, and takes you back to the welcome screen.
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
          Your practice history, streak and mock results on this phone will be deleted. This can’t be undone.
        </T>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Button kind="light" title="Keep it" onPress={() => setConfirm(false)} style={{ flex: 1 }} height={48} />
          <Button
            title="Erase"
            onPress={() => {
              setConfirm(false);
              resetAll();
              // Back to the tabs, which send a student with no name to Welcome.
              if (router.canDismiss()) router.dismissAll();
              else router.replace('/welcome');
            }}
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
  about: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 8 },
});
