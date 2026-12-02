import { useCallback, useEffect, useState } from "react";
import type { Pokemon as ApiPokemon } from "pokenode-ts";
import { getEvolutionChain, getPokemon, getSpecies } from "../api/pokeapi";
import { buildEvolutionPaths, type EvolutionNode } from "../lib/evolution";
import { getIdFromUrl } from "../lib/pokemon";

export type Variety = { name: string; id: number; isDefault: boolean };

export type SpeciesDetail = {
  isLegendary: boolean;
  evolutionPaths: EvolutionNode[][];
  varieties: Variety[];
};

/**
 * Charge un Pokémon, puis (en second temps) les infos d'espèce : évolutions et formes.
 * La fiche s'affiche dès que le Pokémon est là ; l'espèce arrive ensuite (`species === null`).
 */
export function usePokemonDetail(name: string) {
  const [pokemon, setPokemon] = useState<ApiPokemon | null>(null);
  const [species, setSpecies] = useState<SpeciesDetail | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setPokemon(null);
    setSpecies(null);
    setError(false);
    let loaded = false;

    (async () => {
      try {
        const data = await getPokemon(name);
        if (cancelled) return;
        setPokemon(data);
        loaded = true;

        const speciesData = await getSpecies(data.species.name);
        const varieties: Variety[] = speciesData.varieties
          .map((v) => ({ name: v.pokemon.name, id: getIdFromUrl(v.pokemon.url), isDefault: v.is_default }))
          .sort((a, b) => Number(b.isDefault) - Number(a.isDefault) || a.name.localeCompare(b.name));

        let evolutionPaths: EvolutionNode[][] = [];
        if (speciesData.evolution_chain?.url) {
          const chain = await getEvolutionChain(getIdFromUrl(speciesData.evolution_chain.url));
          evolutionPaths = buildEvolutionPaths(chain.chain);
        }
        if (!cancelled) {
          setSpecies({ isLegendary: speciesData.is_legendary, evolutionPaths, varieties });
        }
      } catch {
        // Seul l'échec du Pokémon est bloquant ; l'espèce est un bonus d'affichage.
        if (!cancelled && !loaded) setError(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [name, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  return { pokemon, species, error, retry };
}
