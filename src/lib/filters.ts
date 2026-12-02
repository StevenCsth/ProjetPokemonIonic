export type TypeMode = "all" | "mono" | "multi";
export type EvoFilter = "all" | "stage1" | "no_evo";

export const GENERATIONS = [
  "generation-i",
  "generation-ii",
  "generation-iii",
  "generation-iv",
  "generation-v",
  "generation-vi",
  "generation-vii",
  "generation-viii",
  "generation-ix",
] as const;

export type Filters = {
  types: string[];
  typeMode: TypeMode;
  generation: string; // "all" ou une valeur de GENERATIONS
  evo: EvoFilter;
};

export const DEFAULT_FILTERS: Filters = {
  types: [],
  typeMode: "all",
  generation: "all",
  evo: "all",
};

/** Données déjà chargées pour un Pokémon (chaque champ arrive de façon asynchrone). */
export type PokemonMeta = {
  types?: string[];
  generation?: string;
  isBase?: boolean;
  chainSize?: number;
};

export type FilterNeeds = {
  types: boolean;
  generation: boolean;
  evolution: boolean; // stade de base / lignée : coûteux (1 requête par espèce)
  chainSize: boolean;
};

export function getFilterNeeds(filters: Filters): FilterNeeds {
  return {
    types: filters.types.length > 0 || filters.typeMode !== "all",
    generation: filters.generation !== "all",
    evolution: filters.evo !== "all",
    chainSize: filters.evo === "no_evo",
  };
}

export function hasActiveFilters(filters: Filters): boolean {
  const needs = getFilterNeeds(filters);
  return needs.types || needs.generation || needs.evolution;
}

/** Vrai si toutes les données nécessaires aux filtres actifs sont chargées pour ces Pokémon. */
export function isMetaReady(
  names: readonly string[],
  meta: Record<string, PokemonMeta | undefined>,
  needs: FilterNeeds
): boolean {
  return names.every((name) => {
    const m = meta[name];
    if (needs.types && !m?.types) return false;
    if (needs.generation && m?.generation === undefined) return false;
    if (needs.evolution && m?.isBase === undefined) return false;
    if (needs.chainSize && m?.chainSize === undefined) return false;
    return true;
  });
}

export function matchesFilters(meta: PokemonMeta | undefined, filters: Filters): boolean {
  const types = meta?.types ?? [];

  if (!filters.types.every((t) => types.includes(t))) return false;
  if (filters.typeMode === "mono" && types.length !== 1) return false;
  if (filters.typeMode === "multi" && types.length <= 1) return false;
  if (filters.generation !== "all" && meta?.generation !== filters.generation) return false;
  if (filters.evo === "stage1" && !meta?.isBase) return false;
  if (filters.evo === "no_evo" && meta?.chainSize !== 1) return false;

  return true;
}

export function filterPokemons<T extends { name: string }>(
  items: readonly T[],
  meta: Record<string, PokemonMeta | undefined>,
  filters: Filters
): T[] {
  if (!hasActiveFilters(filters)) return items.slice();
  return items.filter((item) => matchesFilters(meta[item.name], filters));
}

export function generationLabel(generation: string): string {
  return `Gen ${generation.replace("generation-", "").toUpperCase()}`;
}
