import type { Team } from "../types/models";

export const STORAGE_KEY = "pokemonTeams";

function isTeam(value: unknown): value is Team {
  if (typeof value !== "object" || value === null) return false;
  const team = value as Partial<Team>;
  return (
    typeof team.id === "string" &&
    typeof team.name === "string" &&
    Array.isArray(team.pokemons) &&
    team.pokemons.every(
      (p) => typeof p?.id === "number" && typeof p?.name === "string" && typeof p?.image === "string"
    )
  );
}

/** Lit les équipes sauvegardées. Ignore silencieusement les données corrompues. */
export function loadTeams(storage: Storage = localStorage): Team[] {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isTeam) : [];
  } catch {
    return [];
  }
}

export function saveTeams(teams: readonly Team[], storage: Storage = localStorage): void {
  storage.setItem(STORAGE_KEY, JSON.stringify(teams));
}
