/** Mélange de Fisher-Yates (non biaisé), sans modifier le tableau d'origine. */
export function shuffle<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const result = items.slice();
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** Tire `count` éléments distincts au hasard. */
export function pickRandom<T>(
  items: readonly T[],
  count: number,
  random: () => number = Math.random
): T[] {
  return shuffle(items, random).slice(0, count);
}
