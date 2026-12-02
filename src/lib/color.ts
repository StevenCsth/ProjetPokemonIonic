import { POKEMON_TYPE_COLORS } from "../constants/pokemonTypeColors";

export const FALLBACK_TYPE_COLOR = "#94a3b8";

/** Renvoie une couleur de texte lisible (sombre ou claire) sur le fond donné. */
export function readableTextColor(hexColor: string): string {
  const hex = hexColor.replace("#", "");
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  return luminance > 0.65 ? "#242423" : "#FFFFFF";
}

export function typeColor(typeName: string): string {
  return POKEMON_TYPE_COLORS[typeName.toLowerCase()] ?? FALLBACK_TYPE_COLOR;
}
