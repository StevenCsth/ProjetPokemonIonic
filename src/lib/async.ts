/**
 * Traite `items` avec au plus `concurrency` tâches en parallèle,
 * pour ne pas saturer l'API avec des centaines de requêtes simultanées.
 */
export async function runWithConcurrency<T>(
  items: readonly T[],
  concurrency: number,
  worker: (item: T, index: number) => Promise<void>,
  shouldStop: () => boolean = () => false
): Promise<void> {
  let next = 0;
  const run = async () => {
    while (next < items.length && !shouldStop()) {
      const index = next++;
      await worker(items[index], index);
    }
  };
  await Promise.all(Array.from({ length: Math.max(1, concurrency) }, run));
}
