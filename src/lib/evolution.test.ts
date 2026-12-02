import type { ChainLink } from "pokenode-ts";
import { buildEvolutionPaths, countSpecies } from "./evolution";

const link = (name: string, id: number, evolves_to: ChainLink[] = []): ChainLink =>
  ({
    species: { name, url: `https://pokeapi.co/api/v2/pokemon-species/${id}/` },
    evolves_to,
  }) as ChainLink;

const eevee = link("eevee", 133, [link("vaporeon", 134), link("jolteon", 135)]);
const charmander = link("charmander", 4, [link("charmeleon", 5, [link("charizard", 6)])]);

describe("buildEvolutionPaths", () => {
  it("renvoie un seul chemin pour une lignée linéaire", () => {
    const [path, ...rest] = buildEvolutionPaths(charmander);
    expect(rest).toHaveLength(0);
    expect(path.map((n) => n.name)).toEqual(["charmander", "charmeleon", "charizard"]);
  });

  it("renvoie un chemin par évolution pour une lignée ramifiée", () => {
    const paths = buildEvolutionPaths(eevee).map((p) => p.map((n) => n.name));
    expect(paths).toEqual([
      ["eevee", "vaporeon"],
      ["eevee", "jolteon"],
    ]);
  });

  it("renvoie l'id de chaque espèce", () => {
    expect(buildEvolutionPaths(charmander)[0].map((n) => n.id)).toEqual([4, 5, 6]);
  });

  it("gère un Pokémon sans évolution", () => {
    expect(buildEvolutionPaths(link("ditto", 132))).toEqual([[{ name: "ditto", id: 132 }]]);
  });
});

describe("countSpecies", () => {
  it("compte les espèces de la lignée", () => {
    expect(countSpecies(link("ditto", 132))).toBe(1);
    expect(countSpecies(charmander)).toBe(3);
    expect(countSpecies(eevee)).toBe(3);
  });
});
