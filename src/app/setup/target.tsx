// Setup step 3: the school the student is aiming for, and the course.
// One first choice only. They search the full list (content/schools.ts) or
// type their school's name if it's missing. This step can be skipped.

import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/Icon';
import { SetupHeader, SetupTitle, useSetupFlow } from '@/components/Setup';
import { T } from '@/components/Text';
import { Button } from '@/components/ui';
import { SCHOOL_KINDS, searchSchools, type School, type SchoolKind } from '@/content/schools';
import { setTarget, useAppState, type TargetSchool } from '@/data/store';
import { themed, useColors } from '@/theme/theme';
import { fonts, MAX_WIDTH, radius } from '@/theme/tokens';

// True while the on-screen keyboard is up (never on a computer).
function useKeyboardOpen(): boolean {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const ios = Platform.OS === 'ios';
    const show = Keyboard.addListener(ios ? 'keyboardWillShow' : 'keyboardDidShow', () => setOpen(true));
    const hide = Keyboard.addListener(ios ? 'keyboardWillHide' : 'keyboardDidHide', () => setOpen(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  return open;
}

export default function SetupTarget() {
  const state = useAppState();
  const flow = useSetupFlow('/setup/about');
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const styles = useStyles();
  const { height } = useWindowDimensions();
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState<SchoolKind | 'all'>('all');
  const [school, setSchool] = useState<TargetSchool | null>(state.targetSchool);
  const [course, setCourse] = useState(state.targetCourse ?? '');
  const [field, setField] = useState<'search' | 'course' | null>(null);

  // With the keyboard up there isn't room for everything, so the screen
  // shows only the part being typed in: the list while searching, or the
  // course box while typing a course.
  const keyboardOpen = useKeyboardOpen();
  const typing = keyboardOpen ? field : null;

  const typed = query.trim();
  const matches = useMemo(() => {
    const found = searchSchools(query, kind);
    // The chosen school goes first so it's easy to see.
    const chosen = found.find((s) => s.id === school?.id);
    return chosen ? [chosen, ...found.filter((s) => s !== chosen)] : found;
  }, [query, kind, school]);

  const pick = (next: TargetSchool) => {
    setSchool(next);
    Keyboard.dismiss();
  };

  const addTyped = () => {
    pick({ id: null, name: typed.slice(0, 80) });
    setQuery('');
  };

  const renderSchool = ({ item }: { item: School }) => {
    const on = item.id === school?.id;
    return (
      <Pressable
        accessibilityRole="radio"
        aria-checked={on}
        accessibilityLabel={`${item.name}, ${item.state}`}
        onPress={() => pick({ id: item.id, name: item.name })}
        style={({ pressed }) => [styles.school, on && { backgroundColor: colors.limeWash }, pressed && { opacity: 0.8 }]}
      >
        <View style={[styles.ring, on && { borderColor: colors.green }]}>{on ? <View style={styles.dot} /> : null}</View>
        <View style={{ flex: 1 }}>
          <T size={15} weight="semibold">
            {item.short || item.name}
          </T>
          <T size={12} color={colors.muted}>
            {item.short ? `${item.name} · ${item.state}` : item.state}
          </T>
        </View>
      </Pressable>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.ground, paddingTop: insets.top }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <View style={styles.body}>
          <View style={styles.column}>
            <SetupHeader step={3} editing={flow.editing} onSkip={flow.editing ? undefined : () => router.push('/setup/about')} />

            {typing ? null : (
              <SetupTitle title="Where are you aiming?" subtitle={height >= 700 ? 'Pick your first-choice school.' : undefined} />
            )}

            {typing === 'course' ? null : (
              <>
                <View style={styles.search}>
                  <Icon name="search" size={18} color={colors.muted} strokeWidth={2} />
                  <TextInput
                    value={query}
                    onChangeText={setQuery}
                    onFocus={() => setField('search')}
                    placeholder="Search, e.g. UNILAG or Ibadan"
                    placeholderTextColor={colors.headlineGrey}
                    accessibilityLabel="Search for your school"
                    autoCorrect={false}
                    returnKeyType="search"
                    style={styles.searchInput}
                  />
                  {query ? (
                    <Pressable accessibilityRole="button" accessibilityLabel="Clear search" onPress={() => setQuery('')} hitSlop={12}>
                      <Icon name="close" size={18} color={colors.muted} strokeWidth={2} />
                    </Pressable>
                  ) : null}
                </View>

                <View style={{ marginRight: -20 }}>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                    contentContainerStyle={{ gap: 6, paddingRight: 20 }}
                    accessibilityRole="radiogroup"
                    accessibilityLabel="Type of school"
                  >
                    {SCHOOL_KINDS.map((k) => {
                      const on = k.id === kind;
                      return (
                        <Pressable
                          key={k.id}
                          accessibilityRole="radio"
                          aria-checked={on}
                          onPress={() => setKind(k.id)}
                          style={[styles.chip, on && { backgroundColor: colors.pill, borderColor: colors.pill }]}
                        >
                          <T size={14} weight="semibold" color={on ? colors.onPill : colors.ink}>
                            {k.label}
                          </T>
                        </Pressable>
                      );
                    })}
                  </ScrollView>
                </View>

                <View style={styles.list}>
                  <FlatList
                    data={matches}
                    keyExtractor={(s) => s.id}
                    renderItem={renderSchool}
                    keyboardShouldPersistTaps="handled"
                    initialNumToRender={12}
                    contentContainerStyle={{ padding: 6, gap: 2 }}
                    ListEmptyComponent={
                      <T size={14} lh={20} color={colors.muted} style={{ padding: 10 }}>
                        {typed ? `No school matches “${typed}”. Check the spelling, or add it yourself.` : 'No schools of this type yet.'}
                      </T>
                    }
                    ListFooterComponent={
                      typed ? (
                        <View style={styles.add}>
                          {matches.length > 0 ? (
                            <T size={13} color={colors.muted}>
                              Can’t see your school?
                            </T>
                          ) : null}
                          <Pressable accessibilityRole="button" onPress={addTyped} style={({ pressed }) => [styles.addButton, pressed && { opacity: 0.8 }]}>
                            <T size={14} weight="semibold">
                              Add “{typed}” as my school
                            </T>
                          </Pressable>
                        </View>
                      ) : null
                    }
                  />
                </View>
              </>
            )}

            {typing === 'search' ? null : (
              <>
                <View style={styles.choiceLine}>
                  <T size={14} lh={20} color={colors.muted} style={{ flex: 1 }}>
                    First choice:{' '}
                    <T size={14} lh={20} weight="semibold">
                      {school?.name ?? 'not chosen yet'}
                    </T>
                  </T>
                  {school ? (
                    <Pressable accessibilityRole="button" accessibilityLabel="Remove my first choice" onPress={() => setSchool(null)} hitSlop={12}>
                      <T size={13} weight="semibold" color={colors.green}>
                        Remove
                      </T>
                    </Pressable>
                  ) : null}
                </View>

                <View style={{ gap: 8 }}>
                  <T size={16} weight="bold" nativeID="target-course-label">
                    Course you want to study
                  </T>
                  <TextInput
                    value={course}
                    onChangeText={setCourse}
                    onFocus={() => setField('course')}
                    placeholder="e.g. Mechanical Engineering"
                    placeholderTextColor={colors.headlineGrey}
                    accessibilityLabel="Course you want to study"
                    accessibilityLabelledBy="target-course-label"
                    autoCapitalize="words"
                    maxLength={80}
                    returnKeyType="done"
                    style={styles.input}
                  />
                </View>
              </>
            )}
          </View>
        </View>

        {typing === 'search' ? null : (
          <View style={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: 16 + (keyboardOpen ? 0 : insets.bottom) }}>
            <View style={styles.footer}>
              <Button
                title={flow.cta}
                icon={flow.editing ? undefined : 'arrowRight'}
                onPress={() => {
                  setTarget(school, course);
                  flow.advance();
                }}
              />
            </View>
          </View>
        )}
      </KeyboardAvoidingView>
    </View>
  );
}

const useStyles = themed((colors) => ({
  body: { flex: 1, paddingHorizontal: 20, paddingTop: 16 },
  column: { flex: 1, width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center', gap: 12 },
  footer: { width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 50,
    paddingHorizontal: 14,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.pill,
  },
  searchInput: { flex: 1, height: '100%', fontFamily: fonts.medium, fontSize: 15, color: colors.ink },
  chip: {
    height: 44,
    paddingHorizontal: 16,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: {
    flex: 1,
    minHeight: 120,
    overflow: 'hidden',
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.row,
  },
  school: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 48,
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 14,
  },
  ring: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.headlineGrey,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.green },
  add: { gap: 8, padding: 10, alignItems: 'flex-start' },
  addButton: {
    minHeight: 44,
    paddingHorizontal: 16,
    paddingVertical: 8,
    justifyContent: 'center',
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.card,
  },
  choiceLine: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  input: {
    height: 50,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: 14,
    paddingHorizontal: 14,
    backgroundColor: colors.card,
    fontFamily: fonts.medium,
    fontSize: 16,
    color: colors.ink,
  },
}));
