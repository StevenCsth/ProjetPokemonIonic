import { useEffect, useRef, useState } from "react";
import { getChainSize, getSpeciesInfo } from "../api/pokeapi";
import { runWithConcurrency } from "../lib/async";

export type EvolutionData = { isBase: boolean; chainSize?: number };

type Item = { id: number };

const CONCURRENCY = 8;
const FLUSH_EVERY = 40;

/**
 * Charge progressivement les données d'évolution (stade de base, taille de la lignée)
 * des Pokémon donnés. Ces données exigent une requête par espèce : on ne les charge que
 * si un filtre d'évolution est actif (`enabled`), par lots, avec une progression.
 * `items` doit être mémoïsé par l'appelant.
 */
export function useEvolutionData(items: readonly Item[], enabled: boolean, needChainSize: boolean) {
  const [data, setData] = useState<Record<number, EvolutionData>>({});
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const dataRef = useRef(data);
  dataRef.current = data;

  useEffect(() => {
    if (!enabled) return;
    const missing = items.filter((item) => {
      const known = dataRef.current[item.id];
      return !known || (needChainSize && known.chainSize === undefined);
    });
    if (missing.length === 0) {
      setProgress({ done: 0, total: 0 });
      return;
    }

    let cancelled = false;
    let buffer: Record<number, EvolutionData> = {};
    let done = 0;
    setProgress({ done: 0, total: missing.length });

    const flush = () => {
      const batch = buffer;
      buffer = {};
      setData((prev) => ({ ...prev, ...batch }));
      setProgress({ done, total: missing.length });
    };

    runWithConcurrency(
      missing,
      CONCURRENCY,
      async (item) => {
        let result: EvolutionData;
        try {
          const info = await getSpeciesInfo(item.id);
          result = { isBase: info.isBase };
          if (needChainSize) {
            result.chainSize = info.chainId === null ? 1 : await getChainSize(info.chainId);
          }
        } catch {
          result = { isBase: false, chainSize: 0 }; // échec réseau : exclu plutôt que de bloquer
        }
        if (cancelled) return;
        buffer[item.id] = result;
        done++;
        if (done % FLUSH_EVERY === 0) flush();
      },
      () => cancelled
    ).then(() => {
      if (!cancelled) {
        flush();
        setProgress({ done: 0, total: 0 });
      }
    });

    return () => {
      cancelled = true;
    };
  }, [items, enabled, needChainSize]);

  const loading = progress.total > 0;
  return { data, loading, progress };
}
