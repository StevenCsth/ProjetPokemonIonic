import type { Team } from "../types/models";
import { STORAGE_KEY, loadTeams, saveTeams } from "./teamStorage";

const team: Team = {
  id: "t1",
  name: "Kanto",
  pokemons: [{ id: 25, name: "pikachu", image: "pikachu.png" }],
};

describe("teamStorage", () => {
  beforeEach(() => localStorage.clear());

  it("renvoie une liste vide si rien n'est sauvegardé", () => {
    expect(loadTeams()).toEqual([]);
  });

  it("sauvegarde puis relit les équipes", () => {
    saveTeams([team]);
    expect(loadTeams()).toEqual([team]);
  });

  it("ignore un JSON invalide", () => {
    localStorage.setItem(STORAGE_KEY, "{pas du json");
    expect(loadTeams()).toEqual([]);
  });

  it("ignore un contenu qui n'est pas une liste", () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ foo: "bar" }));
    expect(loadTeams()).toEqual([]);
  });

  it("ne garde que les équipes valides", () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([team, { id: 1, name: "cassée" }, null]));
    expect(loadTeams()).toEqual([team]);
  });
});
