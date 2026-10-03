// Enough Markdown for explanations, quick rules and study notes: "## "
// headings, numbered lines, bullet lines and paragraphs, each with inline
// **bold**, ~sub~ and ^sup^.

import { View } from 'react-native';

import { useColors } from '@/theme/theme';
import { Rich, T } from './Text';

export type Block = { kind: 'h' | 'ol' | 'ul' | 'p'; marker?: string; text: string };

export function parseBlocks(src: string): Block[] {
  const blocks: Block[] = [];
  for (const raw of src.split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    const h = /^##\s+(.*)$/.exec(line);
    const ol = /^(\d+)\.\s+(.*)$/.exec(line);
    const ul = /^[-•]\s+(.*)$/.exec(line);
    if (h) blocks.push({ kind: 'h', text: h[1] });
    else if (ol) blocks.push({ kind: 'ol', marker: `${ol[1]}.`, text: ol[2] });
    else if (ul) blocks.push({ kind: 'ul', marker: '•', text: ul[1] });
    else blocks.push({ kind: 'p', text: line });
  }
  return blocks;
}

export function Markdown({ text, size = 14, color: given, gap = 6 }: {
  text: string;
  size?: number;
  color?: string;
  gap?: number;
}) {
  const colors = useColors();
  const color = given ?? colors.inkSoft;
  const lh = Math.round(size * 1.5);
  return (
    <View style={{ gap }}>
      {parseBlocks(text).map((b, i) =>
        b.kind === 'h' ? (
          <T key={i} size={size + 2} lh={lh + 2} weight="bold" style={{ marginTop: i === 0 ? 0 : 8 }} accessibilityRole="header">
            {b.text}
          </T>
        ) : b.kind === 'p' ? (
          <Rich key={i} text={b.text} size={size} lh={lh} color={color} />
        ) : (
          <View key={i} style={{ flexDirection: 'row', gap: 8 }}>
            <T size={size} lh={lh} color={color} weight="semibold" style={{ minWidth: 16 }}>
              {b.marker}
            </T>
            <Rich text={b.text} size={size} lh={lh} color={color} style={{ flex: 1 }} />
          </View>
        ),
      )}
    </View>
  );
}
