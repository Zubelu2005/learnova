// ["UTME", "WAEC", "NECO"] -> "UTME, WAEC and NECO"
export function joinWords(words: string[]): string {
  if (words.length <= 1) return words[0] ?? '';
  return `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`;
}
