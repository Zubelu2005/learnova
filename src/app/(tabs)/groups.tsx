// Groups, quiz battles and leaderboards come next. The server side is
// already built (see supabase/); this screen explains what's coming.

import { View } from 'react-native';

import { T } from '@/components/Text';
import { Bubble, Card, Screen } from '@/components/ui';
import { useColors, type Palette } from '@/theme/theme';
import type { IconName } from '@/components/Icon';

const coming = (colors: Palette): { icon: IconName; tint: string; ink: string; title: string; text: string }[] => [
  {
    icon: 'users',
    tint: colors.teal,
    ink: colors.tealInk,
    title: 'Study groups',
    text: 'Suggested by the school, course and subjects you are aiming for.',
  },
  {
    icon: 'zap',
    tint: colors.peach,
    ink: colors.peachInk,
    title: 'Quiz battles',
    text: 'Live rounds in your group: 20 seconds a question, points for speed.',
  },
  {
    icon: 'trend',
    tint: colors.lavender,
    ink: colors.lavenderInk,
    title: 'Leaderboards',
    text: 'Longest streaks and most questions done, for everyone, your course and your groups.',
  },
];

export default function GroupsScreen() {
  const colors = useColors();
  return (
    <Screen tabs>
      <View style={{ gap: 6 }}>
        <T size={30} weight="semibold" style={{ letterSpacing: -0.5 }}>
          Groups
        </T>
        <T size={14} lh={21} color={colors.muted}>
          Study with students aiming for the same school, course and subjects as you. Coming soon.
        </T>
      </View>

      {coming(colors).map((c) => (
        <Card key={c.title} style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start', padding: 16 }}>
          <Bubble icon={c.icon} tint={c.tint} ink={c.ink} />
          <View style={{ flex: 1, gap: 3 }}>
            <T size={16} weight="bold">
              {c.title}
            </T>
            <T size={13} lh={19} color={colors.muted}>
              {c.text}
            </T>
          </View>
        </Card>
      ))}

      <Card style={{ padding: 16 }}>
        <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
          <Bubble icon="shield" tint={colors.correctBg} ink={colors.correct} />
          <T size={16} weight="bold" style={{ flex: 1 }}>
            Safe by design
          </T>
        </View>
        <T size={13} lh={20} color={colors.inkSoft}>
          Under-18s and adults are in separate groups, and a parent approves before an under-18 joins. There are no private
          messages. Phone numbers, links and exam-fraud offers are blocked, and trained moderators check reports.
        </T>
      </Card>
    </Screen>
  );
}
