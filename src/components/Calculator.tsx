// A basic on-screen calculator, like the one at JAMB CBT centres.

import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { exam } from '@/theme/tokens';
import { Dialog } from './Sheet';
import { T } from './Text';

type Op = '+' | '−' | '×' | '÷';

function apply(a: number, b: number, op: Op): number {
  switch (op) {
    case '+': return a + b;
    case '−': return a - b;
    case '×': return a * b;
    case '÷': return b === 0 ? NaN : a / b;
  }
}

function show(n: number): string {
  if (!Number.isFinite(n)) return 'Error';
  const s = String(Number(n.toPrecision(12)));
  return s.length > 14 ? n.toExponential(6) : s;
}

export function Calculator({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const [display, setDisplay] = useState('0');
  const [stored, setStored] = useState<number | null>(null);
  const [op, setOp] = useState<Op | null>(null);
  const [fresh, setFresh] = useState(true);

  function digit(d: string) {
    if (display === 'Error' || fresh) {
      setDisplay(d === '.' ? '0.' : d);
      setFresh(false);
    } else if (!(d === '.' && display.includes('.')) && display.length < 14) {
      setDisplay(display === '0' && d !== '.' ? d : display + d);
    }
  }

  function operator(next: Op) {
    const value = Number(display);
    if (stored !== null && op && !fresh) {
      const r = apply(stored, value, op);
      setDisplay(show(r));
      setStored(r);
    } else {
      setStored(value);
    }
    setOp(next);
    setFresh(true);
  }

  function equals() {
    if (stored === null || !op) return;
    setDisplay(show(apply(stored, Number(display), op)));
    setStored(null);
    setOp(null);
    setFresh(true);
  }

  function clear() {
    setDisplay('0');
    setStored(null);
    setOp(null);
    setFresh(true);
  }

  const keys: { label: string; onPress: () => void; kind?: 'op' | 'eq' | 'fn' }[] = [
    { label: 'C', onPress: clear, kind: 'fn' },
    { label: '√', onPress: () => { setDisplay(show(Math.sqrt(Number(display)))); setFresh(true); }, kind: 'fn' },
    { label: 'x²', onPress: () => { setDisplay(show(Number(display) ** 2)); setFresh(true); }, kind: 'fn' },
    { label: '÷', onPress: () => operator('÷'), kind: 'op' },
    { label: '7', onPress: () => digit('7') },
    { label: '8', onPress: () => digit('8') },
    { label: '9', onPress: () => digit('9') },
    { label: '×', onPress: () => operator('×'), kind: 'op' },
    { label: '4', onPress: () => digit('4') },
    { label: '5', onPress: () => digit('5') },
    { label: '6', onPress: () => digit('6') },
    { label: '−', onPress: () => operator('−'), kind: 'op' },
    { label: '1', onPress: () => digit('1') },
    { label: '2', onPress: () => digit('2') },
    { label: '3', onPress: () => digit('3') },
    { label: '+', onPress: () => operator('+'), kind: 'op' },
    { label: '±', onPress: () => setDisplay(show(-Number(display))), kind: 'fn' },
    { label: '0', onPress: () => digit('0') },
    { label: '.', onPress: () => digit('.') },
    { label: '=', onPress: equals, kind: 'eq' },
  ];

  return (
    <Dialog visible={visible} onClose={onClose}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <T size={16} weight="bold" color={exam.ink}>
          Calculator
        </T>
        <Pressable onPress={onClose} accessibilityRole="button" hitSlop={10}>
          <T size={14} weight="semibold" color={exam.navy}>
            Close
          </T>
        </Pressable>
      </View>
      <View style={styles.screen}>
        <T size={28} weight="semibold" color={exam.ink} numberOfLines={1} style={{ textAlign: 'right', fontVariant: ['tabular-nums'] }}>
          {display}
        </T>
      </View>
      <View style={styles.grid}>
        {keys.map((k) => (
          <Pressable
            key={k.label}
            accessibilityRole="button"
            accessibilityLabel={k.label}
            onPress={k.onPress}
            style={({ pressed }) => [
              styles.key,
              k.kind === 'op' && { backgroundColor: exam.navyPale },
              k.kind === 'eq' && { backgroundColor: exam.navy, borderColor: exam.navy },
              pressed && { opacity: 0.7 },
            ]}
          >
            <T size={18} weight="semibold" color={k.kind === 'eq' ? '#FFFFFF' : k.kind === 'op' ? exam.navy : exam.ink}>
              {k.label}
            </T>
          </Pressable>
        ))}
      </View>
    </Dialog>
  );
}

const styles = StyleSheet.create({
  screen: { borderWidth: 1.5, borderColor: exam.border, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  key: {
    width: '22.5%',
    flexGrow: 1,
    height: 52,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: exam.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
