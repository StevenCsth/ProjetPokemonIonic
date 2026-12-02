import { useCallback, useState } from "react";
import type { Pokemon, Team } from "../types/models";
import { createId } from "../lib/id";
import { loadTeams, saveTeams } from "../lib/teamStorage";

/** Gestion des équipes sauvegardées (persistées dans le localStorage). */
export function useTeams() {
  const [teams, setTeams] = useState<Team[]>(() => loadTeams());

  const commit = useCallback((next: Team[]) => {
    setTeams(next);
    saveTeams(next);
  }, []);

  const addTeam = useCallback(
    (name: string, pokemons: Pokemon[]): Team => {
      const team: Team = { id: createId(), name: name.trim(), pokemons };
      commit([...loadTeams(), team]);
      return team;
    },
    [commit]
  );

  const updateTeam = useCallback(
    (id: string, name: string, pokemons: Pokemon[]) => {
      commit(loadTeams().map((t) => (t.id === id ? { ...t, name: name.trim(), pokemons } : t)));
    },
    [commit]
  );

  const deleteTeam = useCallback(
    (id: string) => commit(loadTeams().filter((t) => t.id !== id)),
    [commit]
  );

  return { teams, addTeam, updateTeam, deleteTeam };
}
