import { act, renderHook } from "@testing-library/react";
import { useTeams } from "./useTeams";
import { loadTeams } from "../lib/teamStorage";

const pikachu = { id: 25, name: "pikachu", image: "pikachu.png" };
const mew = { id: 151, name: "mew", image: "mew.png" };

describe("useTeams", () => {
  beforeEach(() => localStorage.clear());

  it("démarre sans équipe", () => {
    const { result } = renderHook(() => useTeams());
    expect(result.current.teams).toEqual([]);
  });

  it("crée une équipe et la persiste", () => {
    const { result } = renderHook(() => useTeams());
    act(() => {
      result.current.addTeam("  Kanto  ", [pikachu]);
    });
    expect(result.current.teams).toHaveLength(1);
    expect(result.current.teams[0]).toMatchObject({ name: "Kanto", pokemons: [pikachu] });
    expect(loadTeams()).toEqual(result.current.teams);
  });

  it("attribue des identifiants distincts", () => {
    const { result } = renderHook(() => useTeams());
    act(() => {
      result.current.addTeam("A", [pikachu]);
      result.current.addTeam("B", [mew]);
    });
    const [a, b] = result.current.teams;
    expect(a.id).not.toBe(b.id);
  });

  it("modifie une équipe existante", () => {
    const { result } = renderHook(() => useTeams());
    act(() => {
      result.current.addTeam("Kanto", [pikachu]);
    });
    const { id } = result.current.teams[0];
    act(() => result.current.updateTeam(id, "Johto", [mew]));
    expect(result.current.teams).toEqual([{ id, name: "Johto", pokemons: [mew] }]);
    expect(loadTeams()).toEqual(result.current.teams);
  });

  it("supprime une équipe", () => {
    const { result } = renderHook(() => useTeams());
    act(() => {
      result.current.addTeam("A", [pikachu]);
      result.current.addTeam("B", [mew]);
    });
    const [a] = result.current.teams;
    act(() => result.current.deleteTeam(a.id));
    expect(result.current.teams.map((t) => t.name)).toEqual(["B"]);
    expect(loadTeams()).toHaveLength(1);
  });

  it("recharge les équipes sauvegardées", () => {
    const first = renderHook(() => useTeams());
    act(() => {
      first.result.current.addTeam("Kanto", [pikachu]);
    });
    const second = renderHook(() => useTeams());
    expect(second.result.current.teams).toHaveLength(1);
  });
});
