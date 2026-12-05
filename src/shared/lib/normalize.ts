const MAP: Record<string, string> = {};
const FAMILIES: [from: number, to: number][] = [
  [0x1210, 0x1200],
  [0x1280, 0x1200],
  [0x1220, 0x1230],
  [0x12d0, 0x12a0],
  [0x1340, 0x1338],
];
for (const [from, to] of FAMILIES) {
  for (let order = 0; order < 7; order++) {
    MAP[String.fromCharCode(from + order)] = String.fromCharCode(to + order);
  }
}

export function normalize(text: string): string {
  return [...text.toLowerCase()].map((c) => MAP[c] ?? c).join('');
}
