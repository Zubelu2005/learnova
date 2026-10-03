// Setup step 2: subjects. Use of English is compulsory for the UTME.

import { useState } from 'react';
import { View } from 'react-native';

import { Choice, SetupHeader, SetupTitle, useSetupFlow } from '@/components/Setup';
import { T } from '@/components/Text';
import { Button, Card, Screen } from '@/components/ui';
import { availableSubjects, SUBJECTS, type SubjectId } from '@/content';
import { setSubjects, useAppState } from '@/data/store';
import { useColors } from '@/theme/theme';

// The eight launch subjects, in the order students usually list them.
const LAUNCH: SubjectId[] = ['english', 'mathematics', 'physics', 'chemistry', 'biology', 'economics', 'government', 'literature'];

export default function SetupSubjects() {
  const state = useAppState();
  const colors = useColors();
  const flow = useSetupFlow('/setup/target');
  const [picked, setPicked] = useState<SubjectId[]>(state.subjects);
  const ready = availableSubjects();
  const chosen = LAUNCH.filter((id) => id === 'english' || picked.includes(id));

  const toggle = (id: SubjectId) => {
    if (id === 'english') return;
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  };

  return (
    <Screen
      gap={18}
      footer={
        <Button
          title={flow.cta}
          icon={flow.editing ? undefined : 'arrowRight'}
          onPress={() => {
            setSubjects(chosen);
            flow.advance();
          }}
        />
      }
    >
      <SetupHeader step={2} editing={flow.editing} />
      <SetupTitle title="Choose your subjects" subtitle="Use of English is compulsory for the UTME, so it’s already picked." />

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {LAUNCH.map((id) => (
          <Choice
            key={id}
            selected={chosen.includes(id)}
            onPress={() => toggle(id)}
            title={SUBJECTS[id].name}
            subtitle={ready.includes(id) ? undefined : 'Questions coming soon'}
            compact
            style={{ flexBasis: '47%', flexGrow: 1 }}
          />
        ))}
      </View>

      <Card style={{ gap: 4, paddingVertical: 14 }}>
        <T size={15} weight="bold">
          {chosen.length} {chosen.length === 1 ? 'subject' : 'subjects'} chosen
        </T>
        <T size={13} lh={19} color={colors.muted}>
          The UTME takes 4: Use of English and 3 others. Pick more if you need them for WAEC or NECO.
        </T>
      </Card>
    </Screen>
  );
}
