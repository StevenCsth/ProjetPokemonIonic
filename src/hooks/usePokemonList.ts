import type { NamedAPIResource } from "pokenode-ts";
import { getPokemonList } from "../api/pokeapi";
import { usePromise } from "./usePromise";

/** Liste complète des Pokémon (chargée une seule fois, puis en cache). */
export function usePokemonList() {
  const { data, loading, error, retry } = usePromise<NamedAPIResource[]>(getPokemonList);
  return { pokemons: data ?? [], loading, error, retry };
}
