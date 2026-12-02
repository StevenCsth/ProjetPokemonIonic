import { formatName, getIdFromUrl, spriteUrl, toPokemon } from "./pokemon";

describe("getIdFromUrl", () => {
  it("extrait l'id d'une URL PokéAPI", () => {
    expect(getIdFromUrl("https://pokeapi.co/api/v2/pokemon/25/")).toBe(25);
  });

  it("fonctionne sans slash final", () => {
    expect(getIdFromUrl("https://pokeapi.co/api/v2/pokemon-species/150")).toBe(150);
  });
});

describe("toPokemon", () => {
  it("construit un Pokémon d'équipe depuis un élément de liste", () => {
    expect(toPokemon({ name: "pikachu", url: "https://pokeapi.co/api/v2/pokemon/25/" })).toEqual({
      id: 25,
      name: "pikachu",
      image: spriteUrl(25),
    });
  });
});

describe("formatName", () => {
  it("met en forme les noms composés", () => {
    expect(formatName("mr-mime")).toBe("Mr Mime");
    expect(formatName("pikachu")).toBe("Pikachu");
  });
});
