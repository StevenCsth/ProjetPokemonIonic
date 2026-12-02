import { MainClient } from "pokenode-ts";

/**
 * Client PokéAPI partagé. pokenode-ts embarque un cache HTTP en mémoire :
 * une même ressource n'est donc jamais téléchargée deux fois par session.
 */
export const Pokedex = new MainClient();
