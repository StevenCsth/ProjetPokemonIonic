import { runWithConcurrency } from "./async";

describe("runWithConcurrency", () => {
  it("traite tous les éléments", async () => {
    const seen: number[] = [];
    await runWithConcurrency([1, 2, 3, 4, 5], 2, async (n) => {
      seen.push(n);
    });
    expect(seen.sort()).toEqual([1, 2, 3, 4, 5]);
  });

  it("ne dépasse jamais la concurrence demandée", async () => {
    let running = 0;
    let peak = 0;
    await runWithConcurrency(Array.from({ length: 20 }, (_, i) => i), 3, async () => {
      running++;
      peak = Math.max(peak, running);
      await new Promise((r) => setTimeout(r, 1));
      running--;
    });
    expect(peak).toBeLessThanOrEqual(3);
    expect(peak).toBeGreaterThan(1);
  });

  it("s'arrête quand shouldStop devient vrai", async () => {
    const seen: number[] = [];
    await runWithConcurrency(
      [1, 2, 3, 4, 5],
      1,
      async (n) => {
        seen.push(n);
      },
      () => seen.length >= 2
    );
    expect(seen).toEqual([1, 2]);
  });
});
