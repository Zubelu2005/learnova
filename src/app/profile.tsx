// Profile: who you are, your exams and subjects, your account, how the app
// looks (light or dark), signing out, and erasing this phone.

import { router } from 'expo-router';
import { useRef, useState, type ReactNode } from 'react';
import { Pressable, TextInput, View } from 'react-native';

import { Icon, type IconName } from '@/components/Icon';
import { Logo } from '@/components/Logo';
import { setupSummary } from '@/components/Setup';
import { Dialog } from '@/components/Sheet';
import { T } from '@/components/Text';
import { BackButton, Button, Screen, Segmented, Tag, TopBar } from '@/components/ui';
import { accountsAvailable, signOut, syncAccount, useAccount } from '@/data/account';
import { hasUnsaved, resetAll, retryRefused, setFirstName, useAppState } from '@/data/store';
import { setThemeChoice, themed, useColors, useIsDark, useThemeChoice, type ThemeChoice } from '@/theme/theme';
import { fonts } from '@/theme/tokens';

export default function ProfileScreen() {
  const state = useAppState();
  const colors = useColors();
  const styles = useStyles();
  const dark = useIsDark();
  const theme = useThemeChoice();
  const account = useAccount();
  const [editing, setEditing] = useState(false);
  const nameInput = useRef<TextInput>(null);
  const [name, setName] = useState(state.firstName ?? '');
  const [confirm, setConfirm] = useState(false);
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
  const saveName = () => {
    if (!changed) return;
    setFirstName(name);
    setEditing(false);
  };

  const summary = setupSummary(state);
  const edit = (step: string) => () => router.push({ pathname: `/setup/${step}`, params: { edit: '1' } } as never);
  const subjectCount = `${state.subjects.length} ${state.subjects.length === 1 ? 'subject' : 'subjects'}`;

  const status = account.signInEnded
    ? 'You’ve been signed out, so new practice isn’t being saved to your account. Sign in again to carry on saving.'
    : !state.historyPulled
      ? 'Fetching your saved progress. It appears here as soon as you’re online.'
      : hasUnsaved(state)
        ? 'Some of your latest practice is waiting to be saved. It goes up as soon as you’re online.'
        : state.refusedAnswers > 0
          ? 'The rest of your progress is saved to your account.'
          : 'Everything is saved to your account. Sign in with this email on a new phone to get it back.';

  return (
    <Screen gap={14}>
      <TopBar
        left={<BackButton />}
        title={
          <T size={20} weight="bold" accessibilityRole="header">
            Profile
          </T>
        }
      />

      <View style={styles.who}>
        <View style={styles.avatar}>
          {state.firstName ? (
            <T size={19} weight="bold" color={colors.deepGreen}>
              {state.firstName.slice(0, 1).toUpperCase()}
            </T>
          ) : (
            <Icon name="user" size={24} color={colors.deepGreen} />
          )}
        </View>
        <View style={{ flex: 1, gap: 5 }}>
          <T size={17} weight="bold" numberOfLines={1}>
            {state.firstName ?? 'Your name'}
          </T>
          {state.classLevel ? <Tag text={state.classLevel} bg={colors.lavender} color={colors.lavenderInk} /> : null}
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Change your name"
          onPress={() => {
            setName(state.firstName ?? '');
            setEditing(true);
          }}
          style={({ pressed }) => [styles.editButton, pressed && { opacity: 0.7 }]}
        >
          <Icon name="edit" size={18} />
        </Pressable>
      </View>

      <Heading>My exams</Heading>
      <View style={styles.group}>
        <Line first icon="calendar" ink={colors.tealInk} title="Exams and dates" value={summary.exams} label={`Exams: ${summary.exams}. Change`} onPress={edit('exams')} />
        <Line icon="book" ink={colors.lavenderInk} title="Subjects" value={subjectCount} label={`Subjects: ${summary.subjects}. Change`} onPress={edit('subjects')} />
        <Line icon="cap" ink={colors.amberInk} title="Target course" value={summary.target} label={`Aiming for: ${summary.target}. Change`} onPress={edit('target')} />
        <Line icon="user" ink={colors.peachInk} title="Class" value={summary.classLevel} label={`Class: ${summary.classLevel}. Change`} onPress={edit('about')} />
      </View>

      {accountsAvailable ? (
        hasAccount ? (
          <>
            <Heading>Your account</Heading>
            <View style={styles.group}>
              <Line first icon="mail" ink={colors.green} title={state.accountEmail ?? 'Signed in'} />
              <View style={styles.note}>
                {state.refusedAnswers > 0 && !account.signInEnded ? (
                  <View style={{ gap: 2 }}>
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
                      style={styles.noteLink}
                    >
                      <T size={13} weight="semibold" color={colors.link}>
                        Try saving again
                      </T>
                    </Pressable>
                  </View>
                ) : null}
                <T size={13} lh={19} color={colors.muted}>
                  {status}
                </T>
                {account.signInEnded ? (
                  <Button
                    title="Sign in again"
                    onPress={() => router.push({ pathname: '/account/email', params: { mode: 'signin', from: 'profile', email: state.accountEmail ?? '' } })}
                    height={46}
                  />
                ) : null}
              </View>
            </View>
          </>
        ) : (
          <>
            <Heading>Save your progress</Heading>
            <View style={styles.group}>
              <Line
                first
                icon="shield"
                ink={colors.green}
                title="Add my email"
                onPress={() => router.push({ pathname: '/account/email', params: { mode: 'save', from: 'profile' } })}
              />
              <Line
                icon="user"
                ink={colors.lavenderInk}
                title="I already have an account"
                onPress={() => router.push({ pathname: '/account/email', params: { mode: 'signin', from: 'profile' } })}
              />
              <View style={styles.note}>
                <T size={13} lh={19} color={colors.muted}>
                  Your progress is on this phone only. Add your email so it is safe if you change or lose your phone.
                </T>
              </View>
            </View>
          </>
        )
      ) : null}

      <Heading>Appearance</Heading>
      <View style={[styles.group, { padding: 12, gap: 10 }]}>
        <Segmented<ThemeChoice>
          label="Light or dark"
          tone="grey"
          options={[
            { id: 'auto', label: 'Automatic' },
            { id: 'light', label: 'Light' },
            { id: 'dark', label: 'Dark' },
          ]}
          value={theme}
          onChange={setThemeChoice}
        />
        <T size={12} lh={18} color={colors.muted}>
          {theme === 'auto'
            ? `Automatic follows your phone’s setting. Right now that is ${dark ? 'dark' : 'light'}.`
            : 'Mock exams always stay white, like the real exam screen.'}
        </T>
      </View>

      <View style={[styles.group, { marginTop: 4 }]}>
        {hasAccount ? <Line first icon="logout" ink={colors.wrongText} title="Sign out" strong danger onPress={() => setLeaving('ask')} /> : null}
        <Line first={!hasAccount} icon="trash" ink={colors.muted} title="Erase everything on this phone" onPress={() => setConfirm(true)} />
      </View>

      <View style={styles.about}>
        <Logo size={28} />
        <T size={13} color={colors.muted}>
          Learnova · test version
        </T>
      </View>

      <Dialog visible={editing} onClose={() => setEditing(false)} raised onShow={() => nameInput.current?.focus()}>
        <T size={19} weight="bold" nativeID="profile-name-label">
          Your first name
        </T>
        <TextInput
          ref={nameInput}
          value={name}
          onChangeText={setName}
          placeholder="Your first name"
          placeholderTextColor={colors.headlineGrey}
          accessibilityLabel="Your first name"
          accessibilityLabelledBy="profile-name-label"
          autoCapitalize="words"
          autoFocus
          maxLength={40}
          returnKeyType="done"
          keyboardAppearance={dark ? 'dark' : 'light'}
          onSubmitEditing={saveName}
          style={styles.input}
        />
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Button kind="light" title="Cancel" onPress={() => setEditing(false)} style={{ flex: 1 }} height={48} />
          <Button title="Save name" onPress={saveName} disabled={!changed} style={{ flex: 1 }} height={48} />
        </View>
      </Dialog>

      <Dialog visible={confirm} onClose={() => setConfirm(false)}>
        <T size={19} weight="bold">
          Erase everything?
        </T>
        <T size={14} lh={21} color={colors.muted}>
          {hasAccount
            ? 'This phone will be cleared and you will be signed out. Progress already saved to your account stays there; practice that hasn’t been saved yet will be lost.'
            : 'Your name, your setup, practice history, streak and mock results on this phone will be deleted. This can’t be undone.'}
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

function Heading({ children }: { children: ReactNode }) {
  const colors = useColors();
  return (
    <T size={13} weight="semibold" color={colors.muted} accessibilityRole="header" style={{ marginTop: 4, marginBottom: -6 }}>
      {children}
    </T>
  );
}

// One line of a settings list: an icon, a name, what it is set to, and an
// arrow when it leads somewhere.
function Line({ icon, ink, title, value, label, onPress, first, strong, danger }: {
  icon: IconName;
  ink: string;
  title: string;
  value?: string;
  label?: string; // read out by screen readers in place of the title
  onPress?: () => void;
  first?: boolean;
  strong?: boolean;
  danger?: boolean;
}) {
  const colors = useColors();
  const styles = useStyles();
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={label}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [styles.line, !first && styles.lineBorder, pressed && { opacity: 0.7 }]}
    >
      <View style={styles.lineIcon}>
        <Icon name={icon} size={19} color={ink} />
      </View>
      <T size={14} weight={strong ? 'semibold' : 'medium'} color={danger ? colors.wrongText : colors.ink} numberOfLines={1} style={{ flexGrow: 1, flexShrink: value ? 0 : 1 }}>
        {title}
      </T>
      {value ? (
        <T size={12} color={colors.muted} numberOfLines={1} style={{ flexShrink: 1, textAlign: 'right' }}>
          {value}
        </T>
      ) : null}
      {onPress && !danger ? (
        <View style={styles.lineArrow}>
          <Icon name="chevron" size={15} color={colors.headlineGrey} strokeWidth={2.2} />
        </View>
      ) : null}
    </Pressable>
  );
}

const useStyles = themed((colors) => ({
  who: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 14,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 24,
  },
  avatar: { width: 60, height: 60, borderRadius: 30, backgroundColor: colors.lime, alignItems: 'center', justifyContent: 'center' },
  editButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.chip,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  group: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: 20, overflow: 'hidden' },
  line: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 54, paddingHorizontal: 16, paddingVertical: 8 },
  lineIcon: { width: 19, height: 19, flexShrink: 0 },
  lineArrow: { width: 15, height: 15, flexShrink: 0 },
  lineBorder: { borderTopWidth: 1, borderTopColor: colors.hairline },
  note: { gap: 10, paddingHorizontal: 16, paddingTop: 12, paddingBottom: 14, borderTopWidth: 1, borderTopColor: colors.hairline },
  noteLink: { minHeight: 36, justifyContent: 'center', alignSelf: 'flex-start' },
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
}));
