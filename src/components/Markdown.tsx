// Enough Markdown for explanations and quick rules: numbered lines,
// bullet lines and paragraphs, each with inline **bold**, ~sub~ and ^sup^.

import { View } from 'react-native';

import { colors } from '@/theme/tokens';
import { Rich, T } from './Text';

type Block = { kind: 'ol' | 'ul' | 'p'; marker?: string; text: string };

function parse(src: string): Block[] {
  const blocks: Block[] = [];
  for (const raw of src.split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    const ol = /^(\d+)\.\s+(.*)$/.exec(line);
    const ul = /^[-•]\s+(.*)$/.exec(line);
    if (ol) blocks.push({ kind: 'ol', marker: `${ol[1]}.`, text: ol[2] });
    else if (ul) blocks.push({ kind: 'ul', marker: '•', text: ul[1] });
    else blocks.push({ kind: 'p', text: line });
  }
  return blocks;
}

export function Markdown({ text, size = 14, color = colors.inkSoft, gap = 6 }: {
  text: string;
  size?: number;
  color?: string;
  gap?: number;
}) {
  const lh = Math.round(size * 1.5);
  return (
    <View style={{ gap }}>
      {parse(text).map((b, i) =>
        b.kind === 'p' ? (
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
