import { useCallback, useEffect, useState } from "react";

type PromiseState<T> = {
  data: T | null;
  loading: boolean;
  error: Error | null;
  retry: () => void;
};

/**
 * Charge une valeur asynchrone. `loader` doit être une fonction stable
 * (définie hors du composant) ; passer `null` désactive le chargement.
 */
export function usePromise<T>(loader: (() => Promise<T>) | null): PromiseState<T> {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [loading, setLoading] = useState(loader !== null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!loader) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    loader()
      .then((value) => {
        if (!cancelled) setData(value);
      })
      .catch((e: unknown) => {
        if (!cancelled) setError(e instanceof Error ? e : new Error(String(e)));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [loader, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  return { data, loading, error, retry };
}
