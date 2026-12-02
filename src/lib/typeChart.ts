/**
 * Tableau des efficacités de types (génération 6 et +).
 * Pour chaque type attaquant : les types qu'il touche en super efficace,
 * en peu efficace, et ceux qui sont immunisés.
 */
export const TYPES = [
  "normal", "fire", "water", "electric", "grass", "ice",
  "fighting", "poison", "ground", "flying", "psychic", "bug",
  "rock", "ghost", "dragon", "dark", "steel", "fairy",
] as const;

export type PokemonType = (typeof TYPES)[number];

type Matchup = { double?: PokemonType[]; half?: PokemonType[]; none?: PokemonType[] };

const CHART: Record<PokemonType, Matchup> = {
  normal: { half: ["rock", "steel"], none: ["ghost"] },
  fire: { double: ["grass", "ice", "bug", "steel"], half: ["fire", "water", "rock", "dragon"] },
  water: { double: ["fire", "ground", "rock"], half: ["water", "grass", "dragon"] },
  electric: { double: ["water", "flying"], half: ["electric", "grass", "dragon"], none: ["ground"] },
  grass: {
    double: ["water", "ground", "rock"],
    half: ["fire", "grass", "poison", "flying", "bug", "dragon", "steel"],
  },
  ice: { double: ["grass", "ground", "flying", "dragon"], half: ["fire", "water", "ice", "steel"] },
  fighting: {
    double: ["normal", "ice", "rock", "dark", "steel"],
    half: ["poison", "flying", "psychic", "bug", "fairy"],
    none: ["ghost"],
  },
  poison: { double: ["grass", "fairy"], half: ["poison", "ground", "rock", "ghost"], none: ["steel"] },
  ground: {
    double: ["fire", "electric", "poison", "rock", "steel"],
    half: ["grass", "bug"],
    none: ["flying"],
  },
  flying: { double: ["grass", "fighting", "bug"], half: ["electric", "rock", "steel"] },
  psychic: { double: ["fighting", "poison"], half: ["psychic", "steel"], none: ["dark"] },
  bug: {
    double: ["grass", "psychic", "dark"],
    half: ["fire", "fighting", "poison", "flying", "ghost", "steel", "fairy"],
  },
  rock: { double: ["fire", "ice", "flying", "bug"], half: ["fighting", "ground", "steel"] },
  ghost: { double: ["psychic", "ghost"], half: ["dark"], none: ["normal"] },
  dragon: { double: ["dragon"], half: ["steel"], none: ["fairy"] },
  dark: { double: ["psychic", "ghost"], half: ["fighting", "dark", "fairy"] },
  steel: { double: ["ice", "rock", "fairy"], half: ["fire", "water", "electric", "steel"] },
  fairy: { double: ["fighting", "dragon", "dark"], half: ["fire", "poison", "steel"] },
};

export function isPokemonType(value: string): value is PokemonType {
  return (TYPES as readonly string[]).includes(value);
}

/** Multiplicateur de dégâts d'une attaque `attacking` sur un Pokémon de types `defending`. */
export function effectiveness(attacking: PokemonType, defending: readonly string[]): number {
  const matchup = CHART[attacking];
  return defending.reduce((multiplier, type) => {
    if (!isPokemonType(type)) return multiplier;
    if (matchup.none?.includes(type)) return multiplier * 0;
    if (matchup.double?.includes(type)) return multiplier * 2;
    if (matchup.half?.includes(type)) return multiplier * 0.5;
    return multiplier;
  }, 1);
}

export type DefenseSummary = {
  weak: number; // membres qui subissent plus de dégâts
  resist: number; // membres qui subissent moins de dégâts (immunité exclue)
  immune: number; // membres immunisés
};

/** Pour chaque type d'attaque, combien de membres de l'équipe sont faibles / résistants / immunisés. */
export function teamDefense(members: readonly (readonly string[])[]): Record<PokemonType, DefenseSummary> {
  const summary = {} as Record<PokemonType, DefenseSummary>;
  for (const attacking of TYPES) {
    const row: DefenseSummary = { weak: 0, resist: 0, immune: 0 };
    for (const types of members) {
      const multiplier = effectiveness(attacking, types);
      if (multiplier === 0) row.immune++;
      else if (multiplier > 1) row.weak++;
      else if (multiplier < 1) row.resist++;
    }
    summary[attacking] = row;
  }
  return summary;
}

/** Types contre lesquels l'équipe est vulnérable : plus de faibles que de résistants/immunisés. */
export function teamWeaknesses(members: readonly (readonly string[])[]): PokemonType[] {
  const defense = teamDefense(members);
  return TYPES.filter((t) => defense[t].weak > defense[t].resist + defense[t].immune);
}

/** Types défenseurs que l'équipe touche en super efficace avec au moins un de ses types (STAB). */
export function offensiveCoverage(members: readonly (readonly string[])[]): PokemonType[] {
  const attackerTypes = new Set(members.flat().filter(isPokemonType));
  return TYPES.filter((defender) =>
    [...attackerTypes].some((attacker) => effectiveness(attacker, [defender]) > 1)
  );
}
