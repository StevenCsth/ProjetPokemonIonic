import { TYPES, effectiveness, offensiveCoverage, teamDefense, teamWeaknesses } from "./typeChart";

describe("effectiveness", () => {
  it("renvoie x2 pour une attaque super efficace", () => {
    expect(effectiveness("water", ["fire"])).toBe(2);
  });

  it("renvoie x0.5 pour une attaque peu efficace", () => {
    expect(effectiveness("fire", ["water"])).toBe(0.5);
  });

  it("renvoie x0 face à une immunité", () => {
    expect(effectiveness("normal", ["ghost"])).toBe(0);
    expect(effectiveness("ground", ["flying"])).toBe(0);
  });

  it("multiplie les efficacités pour un Pokémon à deux types", () => {
    expect(effectiveness("ice", ["dragon", "flying"])).toBe(4);
    expect(effectiveness("grass", ["fire", "flying"])).toBe(0.25);
    expect(effectiveness("rock", ["fire", "flying"])).toBe(4);
  });

  it("une immunité l'emporte sur une faiblesse", () => {
    expect(effectiveness("ground", ["flying", "fire"])).toBe(0);
  });

  it("ignore les types inconnus", () => {
    expect(effectiveness("fire", ["stellar"])).toBe(1);
  });

  it("couvre les 18 types", () => {
    expect(TYPES).toHaveLength(18);
    for (const attacker of TYPES) {
      for (const defender of TYPES) {
        expect([0, 0.5, 1, 2]).toContain(effectiveness(attacker, [defender]));
      }
    }
  });
});

describe("teamDefense", () => {
  it("compte faiblesses, résistances et immunités par type d'attaque", () => {
    // Salamèche (feu), Carapuce (eau), Fantominus (spectre/poison)
    const defense = teamDefense([["fire"], ["water"], ["ghost", "poison"]]);
    expect(defense.water).toEqual({ weak: 1, resist: 1, immune: 0 });
    expect(defense.normal).toEqual({ weak: 0, resist: 0, immune: 1 });
    expect(defense.electric.weak).toBe(1);
  });
});

describe("teamWeaknesses", () => {
  it("liste les types contre lesquels l'équipe est plus faible que résistante", () => {
    // Trois Pokémon faibles à l'eau, aucun ne résiste
    expect(teamWeaknesses([["fire"], ["rock"], ["ground"]])).toContain("water");
  });

  it("ne signale pas un type si la résistance compense la faiblesse", () => {
    expect(teamWeaknesses([["fire"], ["water"]])).not.toContain("water");
  });

  it("renvoie une liste vide pour une équipe vide", () => {
    expect(teamWeaknesses([])).toEqual([]);
  });
});

describe("offensiveCoverage", () => {
  it("liste les types touchés en super efficace par les types de l'équipe", () => {
    const coverage = offensiveCoverage([["fire"], ["water"]]);
    expect(coverage).toEqual(expect.arrayContaining(["grass", "ice", "bug", "steel", "ground", "rock"]));
    expect(coverage).not.toContain("normal");
  });

  it("ne dépend pas de l'ordre ni des doublons de types", () => {
    expect(offensiveCoverage([["fire"], ["fire"]])).toEqual(offensiveCoverage([["fire"]]));
  });

  it("renvoie une liste vide pour une équipe vide", () => {
    expect(offensiveCoverage([])).toEqual([]);
  });
});
