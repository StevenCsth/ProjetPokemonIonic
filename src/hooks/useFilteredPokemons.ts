import { useMemo } from "react";
import type { NamedAPIResource } from "pokenode-ts";
import { getGenerationIndex } from "../api/pokeapi";
import {
  type Filters,
  type PokemonMeta,
  filterPokemons,
  getFilterNeeds,
  hasActiveFilters,
  isMetaReady,
} from "../lib/filters";
import { getIdFromUrl } from "../lib/pokemon";
import { useEvolutionData } from "./useEvolutionData";
import { usePromise } from "./usePromise";
import { useTypesIndex } from "./useTypesIndex";

/**
 * Recherche par nom + filtres (types, génération, évolution) sur la liste complète.
 * Les données de filtrage sont chargées à la demande, au plus juste.
 */
export function useFilteredPokemons(
  pokemons: NamedAPIResource[],
  search: string,
  filters: Filters
) {
  const needs = getFilterNeeds(filters);
  const { typesIndex } = useTypesIndex();
  const generationIndex = usePromise(needs.generation ? getGenerationIndex : null);

  const nameMatches = useMemo(() => {
    const term = search.trim().toLowerCase();
    return term ? pokemons.filter((p) => p.name.includes(term)) : pokemons;
  }, [pokemons, search]);

  const items = useMemo(
    () => nameMatches.map((p) => ({ name: p.name, id: getIdFromUrl(p.url) })),
    [nameMatches]
  );

  const evolution = useEvolutionData(items, needs.evolution, needs.chainSize);

  const meta = useMemo(() => {
    const result: Record<string, PokemonMeta> = {};
    for (const { name, id } of items) {
      const evo = evolution.data[id];
      result[name] = {
        types: typesIndex ? (typesIndex[name] ?? []) : undefined,
        generation: generationIndex.data ? (generationIndex.data[id] ?? "unknown") : undefined,
        isBase: evo?.isBase,
        chainSize: evo?.chainSize,
      };
    }
    return result;
  }, [items, typesIndex, generationIndex.data, evolution.data]);

  const active = hasActiveFilters(filters);
  const ready = !active || isMetaReady(nameMatches.map((p) => p.name), meta, needs);

  const filtered = useMemo(
    () => (ready ? filterPokemons(nameMatches, meta, filters) : []),
    [ready, nameMatches, meta, filters]
  );

  return {
    filtered,
    typesIndex,
    loadingFilters: active && !ready,
    evolutionProgress: evolution.loading ? evolution.progress : null,
  };
}
