// Setup step 4: class and age group. The age group decides which study
// groups a student can see later, so it can't be changed after setup.

import { useState } from 'react';
import { View } from 'react-native';

import { Choice, SetupHeader, SetupTitle, useSetupFlow } from '@/components/Setup';
import { T } from '@/components/Text';
import { Bubble, Button, Card, Screen } from '@/components/ui';
import { accountsAvailable } from '@/data/account';
import { setAbout, useAppState, type AgeBand, type ClassLevel } from '@/data/store';
import { useColors } from '@/theme/theme';

const CLASSES: ClassLevel[] = ['SS1', 'SS2', 'SS3', 'Finished school'];
const AGES: { id: AgeBand; label: string }[] = [
  { id: 'under_18', label: 'Under 18' },
  { id: '18_plus', label: '18 or older' },
];

export default function SetupAbout() {
  const state = useAppState();
  const colors = useColors();
  // A student with no account yet is offered one before the last screen.
  const flow = useSetupFlow(accountsAvailable && !state.accountId ? '/account/email?mode=save&from=setup' : '/setup/done');
  const [classLevel, setClassLevel] = useState<ClassLevel | null>(state.classLevel);
  const [ageBand, setAgeBand] = useState<AgeBand | null>(state.ageBand);
  const ageLocked = state.setupDone;

  return (
    <Screen
      gap={18}
      footer={
        <Button
          title={flow.cta}
          icon={flow.editing ? undefined : 'arrowRight'}
          disabled={!classLevel || !ageBand}
          onPress={() => {
            setAbout(classLevel, ageBand);
            flow.advance();
          }}
        />
      }
    >
      <SetupHeader step={4} editing={flow.editing} />
      <SetupTitle title="A little about you" />

      <View style={{ gap: 10 }}>
        <T size={16} weight="bold">
          Which class are you in?
        </T>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }} accessibilityRole="radiogroup">
          {CLASSES.map((c) => (
            <Choice key={c} mark="none" center selected={classLevel === c} onPress={() => setClassLevel(c)} title={c} style={{ flexBasis: '47%', flexGrow: 1, minHeight: 50 }} />
          ))}
        </View>
      </View>

      <View style={{ gap: 10 }}>
        <T size={16} weight="bold">
          How old are you?
        </T>
        <View style={{ flexDirection: 'row', gap: 8 }} accessibilityRole="radiogroup">
          {AGES.map((a) => (
            <Choice
              key={a.id}
              mark="none"
              center
              selected={ageBand === a.id}
              disabled={ageLocked}
              onPress={() => setAgeBand(a.id)}
              title={a.label}
              style={{ flex: 1 }}
            />
          ))}
        </View>
      </View>

      <Card style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingVertical: 14 }}>
        <Bubble icon="shield" tint={colors.correctBg} ink={colors.correct} size={36} />
        <View style={{ flex: 1, gap: 4 }}>
          <T size={14} weight="bold">
            {ageLocked ? 'Your age group is locked' : 'Why we ask your age'}
          </T>
          <T size={13} lh={19} color={colors.muted}>
            {ageLocked
              ? 'It decides which study groups you can see, so it can’t be changed here. Contact us if it’s wrong.'
              : 'Study groups keep under-18s and adults apart, and a parent approves before an under-18 joins one. You can’t change this yourself later, so please answer truthfully.'}
          </T>
        </View>
      </Card>
    </Screen>
  );
}
