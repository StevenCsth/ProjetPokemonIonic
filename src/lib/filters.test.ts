import {
  DEFAULT_FILTERS,
  filterPokemons,
  generationLabel,
  getFilterNeeds,
  hasActiveFilters,
  isMetaReady,
  matchesFilters,
  type PokemonMeta,
} from "./filters";

const meta: Record<string, PokemonMeta> = {
  bulbasaur: { types: ["grass", "poison"], generation: "generation-i", isBase: true, chainSize: 3 },
  ivysaur: { types: ["grass", "poison"], generation: "generation-i", isBase: false, chainSize: 3 },
  pikachu: { types: ["electric"], generation: "generation-i", isBase: false, chainSize: 3 },
  tauros: { types: ["normal"], generation: "generation-i", isBase: true, chainSize: 1 },
  chikorita: { types: ["grass"], generation: "generation-ii", isBase: true, chainSize: 3 },
};
const items = Object.keys(meta).map((name) => ({ name }));
const names = (list: { name: string }[]) => list.map((p) => p.name);

describe("filtres", () => {
  it("renvoie tout sans filtre actif", () => {
    expect(hasActiveFilters(DEFAULT_FILTERS)).toBe(false);
    expect(filterPokemons(items, meta, DEFAULT_FILTERS)).toHaveLength(items.length);
  });

  it("filtre par type : tous les types choisis doivent être présents", () => {
    const result = filterPokemons(items, meta, { ...DEFAULT_FILTERS, types: ["grass", "poison"] });
    expect(names(result)).toEqual(["bulbasaur", "ivysaur"]);
  });

  it("filtre monotype / multitype", () => {
    expect(names(filterPokemons(items, meta, { ...DEFAULT_FILTERS, typeMode: "mono" }))).toEqual([
      "pikachu",
      "tauros",
      "chikorita",
    ]);
    expect(names(filterPokemons(items, meta, { ...DEFAULT_FILTERS, typeMode: "multi" }))).toEqual([
      "bulbasaur",
      "ivysaur",
    ]);
  });

  it("filtre par génération", () => {
    const result = filterPokemons(items, meta, { ...DEFAULT_FILTERS, generation: "generation-ii" });
    expect(names(result)).toEqual(["chikorita"]);
  });

  it("filtre les Pokémon de stade 1 et sans évolution", () => {
    expect(names(filterPokemons(items, meta, { ...DEFAULT_FILTERS, evo: "stage1" }))).toEqual([
      "bulbasaur",
      "tauros",
      "chikorita",
    ]);
    expect(names(filterPokemons(items, meta, { ...DEFAULT_FILTERS, evo: "no_evo" }))).toEqual(["tauros"]);
  });

  it("combine plusieurs filtres", () => {
    const result = filterPokemons(items, meta, {
      types: ["grass"],
      typeMode: "mono",
      generation: "generation-ii",
      evo: "stage1",
    });
    expect(names(result)).toEqual(["chikorita"]);
  });

  it("exclut un Pokémon dont les données ne sont pas chargées", () => {
    expect(matchesFilters(undefined, { ...DEFAULT_FILTERS, types: ["fire"] })).toBe(false);
  });
});

describe("getFilterNeeds / isMetaReady", () => {
  it("ne demande que les données utiles aux filtres actifs", () => {
    expect(getFilterNeeds({ ...DEFAULT_FILTERS, typeMode: "mono" })).toEqual({
      types: true,
      generation: false,
      evolution: false,
      chainSize: false,
    });
    expect(getFilterNeeds({ ...DEFAULT_FILTERS, evo: "no_evo" })).toMatchObject({
      evolution: true,
      chainSize: true,
    });
  });

  it("détecte les données manquantes", () => {
    const needs = getFilterNeeds({ ...DEFAULT_FILTERS, types: ["fire"] });
    expect(isMetaReady(["pikachu"], meta, needs)).toBe(true);
    expect(isMetaReady(["pikachu", "mew"], meta, needs)).toBe(false);
  });
});

describe("generationLabel", () => {
  it("formate le nom d'une génération", () => {
    expect(generationLabel("generation-iv")).toBe("Gen IV");
  });
});
