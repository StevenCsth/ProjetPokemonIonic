import type {
  EvolutionChain,
  Move,
  NamedAPIResource,
  Pokemon as ApiPokemon,
  PokemonSpecies,
  VersionGroup,
} from "pokenode-ts";
import { Pokedex } from "./client";
import { countSpecies } from "../lib/evolution";
import { GENERATIONS } from "../lib/filters";
import { getIdFromUrl } from "../lib/pokemon";
import { TYPES } from "../lib/typeChart";

/** Nombre de Pokémon du Pokédex national (formes alternatives exclues). */
export const POKEDEX_SIZE = 1025;

const LIST_CACHE_KEY = "pokedex:list:v1";

/**
 * Mémorise les promesses par clé : les appels simultanés sont dédoublonnés
 * et une erreur n'est jamais gardée en cache (le prochain appel réessaie).
 */
function memoize<A extends string | number, R>(fn: (arg: A) => Promise<R>) {
  const cache = new Map<A, Promise<R>>();
  return (arg: A): Promise<R> => {
    let hit = cache.get(arg);
    if (!hit) {
      hit = fn(arg).catch((error) => {
        cache.delete(arg);
        throw error;
      });
      cache.set(arg, hit);
    }
    return hit;
  };
}

/** Exécute `fn` une seule fois ; en cas d'échec, le prochain appel réessaie. */
function once<R>(fn: () => Promise<R>): () => Promise<R> {
  let promise: Promise<R> | null = null;
  return () => {
    promise ??= fn().catch((error) => {
      promise = null;
      throw error;
    });
    return promise;
  };
}

function readCachedList(): NamedAPIResource[] | null {
  try {
    const raw = localStorage.getItem(LIST_CACHE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    return Array.isArray(parsed) && parsed.length > 0 ? (parsed as NamedAPIResource[]) : null;
  } catch {
    return null;
  }
}

let listPromise: Promise<NamedAPIResource[]> | null = null;

/** Liste complète des Pokémon : persistée en local pour un démarrage quasi instantané. */
export function getPokemonList(): Promise<NamedAPIResource[]> {
  if (listPromise) return listPromise;

  const cached = readCachedList();
  if (cached) {
    listPromise = Promise.resolve(cached);
    return listPromise;
  }

  listPromise = Pokedex.pokemon
    .listPokemons(0, POKEDEX_SIZE)
    .then((data) => {
      try {
        localStorage.setItem(LIST_CACHE_KEY, JSON.stringify(data.results));
      } catch {
        // stockage plein ou indisponible : sans conséquence
      }
      return data.results;
    })
    .catch((error) => {
      listPromise = null;
      throw error;
    });
  return listPromise;
}

export const getPokemon = memoize<string, ApiPokemon>((name) =>
  Pokedex.pokemon.getPokemonByName(name)
);

/** Espèce d'un Pokémon, par id ou par nom d'espèce (pas par nom de forme : "deoxys", pas "deoxys-normal"). */
export const getSpecies = memoize<string | number, PokemonSpecies>((key) =>
  Pokedex.pokemon.getPokemonSpeciesByName(String(key))
);

export const getEvolutionChain = memoize<number, EvolutionChain>((id) =>
  Pokedex.evolution.getEvolutionChainById(id)
);

export const getMove = memoize<string, Move>((name) => Pokedex.move.getMoveByName(name));

export const getVersionGroup = memoize<string, VersionGroup>((name) =>
  Pokedex.game.getVersionGroupByName(name)
);

/**
 * Types de TOUS les Pokémon en 18 requêtes (une par type) au lieu d'une par Pokémon.
 * Résultat : { pikachu: ["electric"], bulbasaur: ["grass", "poison"], ... }
 */
export const getTypesIndex = once(async (): Promise<Record<string, string[]>> => {
  const types = await Promise.all(TYPES.map((t) => Pokedex.pokemon.getTypeByName(t)));
  const slots: Record<string, { slot: number; type: string }[]> = {};
  for (const type of types) {
    for (const entry of type.pokemon) {
      (slots[entry.pokemon.name] ??= []).push({ slot: entry.slot, type: type.name });
    }
  }
  const index: Record<string, string[]> = {};
  for (const [name, list] of Object.entries(slots)) {
    index[name] = list.sort((a, b) => a.slot - b.slot).map((s) => s.type);
  }
  return index;
});

/** Génération de chaque espèce, indexée par id d'espèce, en 9 requêtes. */
export const getGenerationIndex = once(async (): Promise<Record<number, string>> => {
  const generations = await Promise.all(
    GENERATIONS.map((_, i) => Pokedex.game.getGenerationById(i + 1))
  );
  const index: Record<number, string> = {};
  for (const generation of generations) {
    for (const species of generation.pokemon_species) {
      index[getIdFromUrl(species.url)] = generation.name;
    }
  }
  return index;
});

export type SpeciesInfo = { isBase: boolean; chainId: number | null };

export async function getSpeciesInfo(speciesId: number): Promise<SpeciesInfo> {
  const species = await getSpecies(speciesId);
  return {
    isBase: species.evolves_from_species == null,
    chainId: species.evolution_chain?.url ? getIdFromUrl(species.evolution_chain.url) : null,
  };
}

export async function getChainSize(chainId: number): Promise<number> {
  const chain = await getEvolutionChain(chainId);
  return countSpecies(chain.chain);
}
