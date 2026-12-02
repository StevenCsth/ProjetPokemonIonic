/** Pokémon tel que stocké dans une équipe (volontairement léger). */
export type Pokemon = {
  id: number;
  name: string;
  image: string;
};

export type Team = {
  id: string;
  name: string;
  pokemons: Pokemon[];
};
