import type { Pokemon } from "../types/models";
import { MAX_TEAM_SIZE, addToTeam, removeFromTeam, validateTeam } from "./teamRules";

const make = (id: number): Pokemon => ({ id, name: `poke-${id}`, image: `img-${id}` });

describe("addToTeam", () => {
  it("ajoute un Pokémon sans modifier l'équipe d'origine", () => {
    const team = [make(1)];
    const result = addToTeam(team, make(2));
    expect(result).toEqual({ ok: true, team: [make(1), make(2)] });
    expect(team).toHaveLength(1);
  });

  it("refuse un doublon", () => {
    expect(addToTeam([make(1)], make(1))).toEqual({ ok: false, reason: "duplicate" });
  });

  it("refuse un septième Pokémon", () => {
    const full = Array.from({ length: MAX_TEAM_SIZE }, (_, i) => make(i + 1));
    expect(addToTeam(full, make(99))).toEqual({ ok: false, reason: "full" });
  });
});

describe("removeFromTeam", () => {
  it("retire le Pokémon demandé", () => {
    expect(removeFromTeam([make(1), make(2)], 1)).toEqual([make(2)]);
  });
});

describe("validateTeam", () => {
  it("exige un nom non vide", () => {
    expect(validateTeam("   ", [make(1)]).valid).toBe(false);
  });

  it("exige au moins un Pokémon", () => {
    expect(validateTeam("Mon équipe", []).valid).toBe(false);
  });

  it("valide une équipe complète", () => {
    expect(validateTeam("Mon équipe", [make(1)])).toEqual({ valid: true });
  });
});
