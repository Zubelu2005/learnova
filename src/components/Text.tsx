import { Text, type TextProps } from 'react-native';

import { useColors } from '@/theme/theme';
import { fonts, type Weight } from '@/theme/tokens';

export type TProps = TextProps & {
  size?: number;
  weight?: Weight;
  color?: string;
  lh?: number;
  center?: boolean;
};

// Custom fonts on Android need one family per weight, so weight picks the
// family rather than setting fontWeight.
export function T({ size = 15, weight = 'regular', color, lh, center, style, ...rest }: TProps) {
  const colors = useColors();
  return (
    <Text
      {...rest}
      style={[
        { fontFamily: fonts[weight], fontSize: size, color: color ?? colors.ink, lineHeight: lh, textAlign: center ? 'center' : undefined },
        style,
      ]}
    />
  );
}

// ---------------------------------------------------------------------------
// Question text: **bold**, ~subscript~ and ^superscript^ (KMnO~4~, cm^3^).
// ---------------------------------------------------------------------------

const SUB: Record<string, string> = {
  '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉',
  '+': '₊', '-': '₋', '−': '₋', '=': '₌', '(': '₍', ')': '₎',
  a: 'ₐ', e: 'ₑ', o: 'ₒ', x: 'ₓ', h: 'ₕ', k: 'ₖ', l: 'ₗ', m: 'ₘ', n: 'ₙ', p: 'ₚ', s: 'ₛ', t: 'ₜ',
};
const SUP: Record<string, string> = {
  '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹',
  '+': '⁺', '-': '⁻', '−': '⁻', '=': '⁼', '(': '⁽', ')': '⁾',
  n: 'ⁿ', i: 'ⁱ', x: 'ˣ', m: 'ᵐ', a: 'ᵃ', b: 'ᵇ',
};

function toScript(text: string, map: Record<string, string>): string | null {
  let out = '';
  for (const ch of text) {
    const mapped = map[ch];
    if (!mapped) return null;
    out += mapped;
  }
  return out;
}

type Piece = { text: string; bold?: boolean; small?: boolean };

export function parseInline(src: string): Piece[] {
  const pieces: Piece[] = [];
  const re = /\*\*(.+?)\*\*|~([^~\s]+)~|\^([^^\s]+)\^/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(src))) {
    if (m.index > last) pieces.push({ text: src.slice(last, m.index) });
    if (m[1] !== undefined) {
      for (const p of parseInline(m[1])) pieces.push({ ...p, bold: true });
    } else {
      const raw = m[2] ?? m[3];
      const mapped = toScript(raw, m[2] !== undefined ? SUB : SUP);
      pieces.push(mapped ? { text: mapped } : { text: raw, small: true });
    }
    last = re.lastIndex;
  }
  if (last < src.length) pieces.push({ text: src.slice(last) });
  return pieces;
}

// Plain-text version, for accessibility labels.
export function plain(src: string): string {
  return parseInline(src).map((p) => p.text).join('');
}

export function Rich({ text, size = 15, weight = 'regular', boldWeight = 'bold', ...rest }: TProps & {
  text: string;
  boldWeight?: Weight;
}) {
  return (
    <T size={size} weight={weight} {...rest}>
      {parseInline(text).map((p, i) =>
        p.bold || p.small ? (
          <Text key={i} style={{ fontFamily: fonts[p.bold ? boldWeight : weight], fontSize: p.small ? size * 0.7 : size }}>
            {p.text}
          </Text>
        ) : (
          p.text
        ),
      )}
    </T>
  );
}
