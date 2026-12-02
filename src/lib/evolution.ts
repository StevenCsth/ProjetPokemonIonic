import type { ChainLink } from "pokenode-ts";
import { getIdFromUrl } from "./pokemon";

export type EvolutionNode = { name: string; id: number };

/** Toutes les lignées d'évolution d'une chaîne, ex: [[eevee, vaporeon], [eevee, jolteon]]. */
export function buildEvolutionPaths(link: ChainLink): EvolutionNode[][] {
  const node: EvolutionNode = { name: link.species.name, id: getIdFromUrl(link.species.url) };
  if (!link.evolves_to || link.evolves_to.length === 0) return [[node]];
  return link.evolves_to.flatMap((next) =>
    buildEvolutionPaths(next).map((path) => [node, ...path])
  );
}

/** Nombre d'espèces distinctes dans la chaîne (1 = pas d'évolution). */
export function countSpecies(link: ChainLink): number {
  return 1 + (link.evolves_to ?? []).reduce((sum, next) => sum + countSpecies(next), 0);
}
