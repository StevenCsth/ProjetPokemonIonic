import { getTypesIndex } from "../api/pokeapi";
import { usePromise } from "./usePromise";

/** Types de tous les Pokémon, indexés par nom. `null` tant que ce n'est pas chargé. */
export function useTypesIndex() {
  const { data, loading, error } = usePromise(getTypesIndex);
  return { typesIndex: data, loading, error };
}
