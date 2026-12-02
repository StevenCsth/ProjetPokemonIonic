import { useMemo } from "react";
import type { Pokemon } from "../types/models";
import { useTypesIndex } from "./useTypesIndex";

/** Types de chaque membre de l'équipe, ou `null` tant que l'index des types se charge. */
export function useTeamTypes(pokemons: readonly Pokemon[]): string[][] | null {
  const { typesIndex } = useTypesIndex();
  return useMemo(
    () => (typesIndex ? pokemons.map((p) => typesIndex[p.name] ?? []) : null),
    [typesIndex, pokemons]
  );
}
