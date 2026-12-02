import type { PokemonSprites } from "pokenode-ts";

export type SpriteItem = { label: string; url: string };

/** Liste dédoublonnée des sprites disponibles, l'artwork officiel en premier. */
export function buildSprites(sprites: PokemonSprites): SpriteItem[] {
  const candidates: Array<SpriteItem | null> = [
    sprites.other?.["official-artwork"]?.front_default
      ? { label: "Official artwork", url: sprites.other["official-artwork"].front_default }
      : null,
    sprites.front_default ? { label: "Front", url: sprites.front_default } : null,
    sprites.back_default ? { label: "Back", url: sprites.back_default } : null,
    sprites.front_shiny ? { label: "Front shiny", url: sprites.front_shiny } : null,
    sprites.back_shiny ? { label: "Back shiny", url: sprites.back_shiny } : null,
  ];

  const seen = new Set<string>();
  const result: SpriteItem[] = [];
  for (const candidate of candidates) {
    if (!candidate || seen.has(candidate.url)) continue;
    seen.add(candidate.url);
    result.push(candidate);
  }
  return result;
}
