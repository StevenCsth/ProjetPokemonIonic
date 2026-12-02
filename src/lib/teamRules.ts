import type { Pokemon } from "../types/models";

export const MAX_TEAM_SIZE = 6;

export type AddResult =
  | { ok: true; team: Pokemon[] }
  | { ok: false; reason: "full" | "duplicate" };

/** Ajoute un Pokémon à une équipe en respectant les règles (6 max, pas de doublon). */
export function addToTeam(team: readonly Pokemon[], pokemon: Pokemon): AddResult {
  if (team.length >= MAX_TEAM_SIZE) return { ok: false, reason: "full" };
  if (team.some((p) => p.id === pokemon.id)) return { ok: false, reason: "duplicate" };
  return { ok: true, team: [...team, pokemon] };
}

export function removeFromTeam(team: readonly Pokemon[], pokemonId: number): Pokemon[] {
  return team.filter((p) => p.id !== pokemonId);
}

export type TeamValidation = { valid: true } | { valid: false; error: string };

export function validateTeam(name: string, pokemons: readonly Pokemon[]): TeamValidation {
  if (!name.trim()) return { valid: false, error: "Please enter a team name." };
  if (pokemons.length === 0) return { valid: false, error: "Please select at least one Pokémon." };
  return { valid: true };
}
