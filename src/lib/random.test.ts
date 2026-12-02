import { pickRandom, shuffle } from "./random";

describe("shuffle", () => {
  it("conserve les mêmes éléments sans modifier le tableau d'origine", () => {
    const input = [1, 2, 3, 4, 5];
    const result = shuffle(input);
    expect(result.slice().sort()).toEqual([1, 2, 3, 4, 5]);
    expect(input).toEqual([1, 2, 3, 4, 5]);
  });

  it("est déterministe pour un générateur donné", () => {
    const constant = () => 0;
    expect(shuffle([1, 2, 3], constant)).toEqual(shuffle([1, 2, 3], constant));
  });

  it("gère un tableau vide", () => {
    expect(shuffle([])).toEqual([]);
  });

  it("donne une distribution uniforme (pas de biais de position)", () => {
    const counts = [0, 0, 0];
    const runs = 6000;
    for (let i = 0; i < runs; i++) counts[shuffle([0, 1, 2])[0]]++;
    for (const count of counts) expect(count / runs).toBeGreaterThan(0.28);
  });
});

describe("pickRandom", () => {
  it("renvoie le nombre demandé d'éléments distincts", () => {
    const picked = pickRandom([1, 2, 3, 4, 5, 6, 7, 8], 6);
    expect(picked).toHaveLength(6);
    expect(new Set(picked).size).toBe(6);
  });

  it("ne dépasse pas la taille de la source", () => {
    expect(pickRandom([1, 2], 6)).toHaveLength(2);
  });
});
