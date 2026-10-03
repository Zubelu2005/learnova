// Setup step 1: which exams, and which year.

import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Choice, SetupHeader, SetupTitle, useSetupFlow } from '@/components/Setup';
import { T } from '@/components/Text';
import { Button, Screen } from '@/components/ui';
import type { ExamId } from '@/content';
import { defaultExamYear, setExams, useAppState } from '@/data/store';
import { themed, useColors } from '@/theme/theme';
import { radius } from '@/theme/tokens';

const OPTIONS: { id: ExamId; name: string; sub: string }[] = [
  { id: 'UTME', name: 'UTME (JAMB)', sub: 'JAMB’s computer-based test' },
  { id: 'WASSCE', name: 'WAEC (WASSCE)', sub: 'Senior school certificate' },
  { id: 'NECO_SSCE', name: 'NECO (SSCE)', sub: 'Senior school certificate' },
  { id: 'POST_UTME', name: 'Post-UTME', sub: 'Your university’s own test' },
];

export default function SetupExams() {
  const state = useAppState();
  const colors = useColors();
  const styles = useStyles();
  const flow = useSetupFlow('/setup/subjects');
  const [picked, setPicked] = useState<ExamId[]>(state.exams);
  const [year, setYear] = useState(state.examYear);
  const first = defaultExamYear();
  const years = Array.from(new Set([first, first + 1, year])).sort();

  const toggle = (id: ExamId) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  return (
    <Screen
      gap={18}
      footer={
        <Button
          title={flow.cta}
          icon={flow.editing ? undefined : 'arrowRight'}
          disabled={picked.length === 0}
          onPress={() => {
            // Keep the exams in a fixed order whatever order they were ticked in.
            setExams(OPTIONS.map((o) => o.id).filter((id) => picked.includes(id)), year);
            flow.advance();
          }}
        />
      }
    >
      <SetupHeader step={1} editing={flow.editing} canGoBack={false} />
      <SetupTitle title="Which exams are you preparing for?" subtitle="Pick all that apply. You can change this later." />

      <View style={{ gap: 8 }}>
        {OPTIONS.map((o) => (
          <Choice key={o.id} selected={picked.includes(o.id)} onPress={() => toggle(o.id)} title={o.name} subtitle={o.sub} style={{ minHeight: 64 }} />
        ))}
      </View>

      <View style={{ gap: 8 }}>
        <T size={16} weight="bold">
          Which year?
        </T>
        <View style={styles.segment} accessibilityRole="radiogroup">
          {years.map((y) => (
            <Pressable
              key={y}
              accessibilityRole="radio"
              aria-checked={y === year}
              onPress={() => setYear(y)}
              style={[styles.segmentItem, y === year && { backgroundColor: colors.pill }]}
            >
              <T size={15} weight="semibold" color={y === year ? colors.onPill : colors.ink}>
                {y}
              </T>
            </Pressable>
          ))}
        </View>
      </View>
    </Screen>
  );
}

const useStyles = themed((colors) => ({
  segment: {
    flexDirection: 'row',
    gap: 4,
    padding: 4,
    alignSelf: 'flex-start',
    borderRadius: radius.pill,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  segmentItem: { height: 44, paddingHorizontal: 24, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
}));
