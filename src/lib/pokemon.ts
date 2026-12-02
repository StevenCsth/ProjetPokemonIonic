import type { NamedAPIResource } from "pokenode-ts";
import type { Pokemon } from "../types/models";

const SPRITES_BASE_URL =
  "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon";

/** Extrait l'identifiant numérique d'une URL PokéAPI (ex: ".../pokemon/25/" → 25). */
export function getIdFromUrl(url: string): number {
  const parts = url.split("/").filter(Boolean);
  return Number(parts[parts.length - 1]);
}

export function spriteUrl(id: number): string {
  return `${SPRITES_BASE_URL}/${id}.png`;
}

/** Convertit un élément de la liste PokéAPI en Pokémon utilisable dans une équipe. */
export function toPokemon(item: NamedAPIResource): Pokemon {
  const id = getIdFromUrl(item.url);
  return { id, name: item.name, image: spriteUrl(id) };
}

export function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

/** "mr-mime" → "Mr Mime" */
export function formatName(value: string): string {
  return value.split("-").map(capitalize).join(" ");
}
