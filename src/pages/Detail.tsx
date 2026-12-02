import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import {
    IonPage,
    IonContent,
    IonChip,
    IonButton,
    IonSegment,
    IonSegmentButton,
    IonLabel,
    IonSkeletonText,
    IonSpinner,
} from "@ionic/react";
import type { Pokemon as ApiPokemon } from "pokenode-ts";
import TypeBadge from "../components/TypeBadge";
import MovesPanel from "../components/detail/MovesPanel";
import { EvolutionPanel, FormsPanel } from "../components/detail/EvolutionPanel";
import SpriteCarousel from "../components/detail/SpriteCarousel";
import { usePokemonDetail } from "../hooks/usePokemonDetail";
import { spriteUrl } from "../lib/pokemon";
import { buildSprites } from "../lib/sprites";
import "./Detail.css";

/** Les cris sont renvoyés par l'API mais absents des types de pokenode-ts. */
type WithCries = { cries?: { latest?: string; legacy?: string } };

type BattleTab = "stats" | "moves";
type SpeciesTab = "evolution" | "forms";

/** Change l'icône de l'onglet pour les Pokémon légendaires (Master Ball), la restaure en quittant. */
function useLegendaryFavicon(isLegendary: boolean) {
    useEffect(() => {
        const favicon =
            document.querySelector<HTMLLinkElement>("#favicon") ??
            document.querySelector<HTMLLinkElement>('link[rel="icon"]');
        if (!favicon) return;
        favicon.setAttribute("href", isLegendary ? "/masterball.webp" : "/pokeball.png");
        return () => favicon.setAttribute("href", "/pokeball.png");
    }, [isLegendary]);
}

function Tile({ title, children, wide }: { title: string; children: React.ReactNode; wide?: boolean }) {
    return (
        <div className={`bento-tile${wide ? " bento-wide" : ""}`}>
            <div className="tile-title">{title}</div>
            {children}
        </div>
    );
}

function DetailSkeleton() {
    return (
        <div className="bento-grid" aria-busy="true" aria-label="Loading Pokémon">
            <div className="bento-tile bento-hero">
                <IonSkeletonText animated style={{ width: 220, height: 220, borderRadius: 16 }} />
                <div className="hero-right" style={{ flex: 1 }}>
                    <IonSkeletonText animated style={{ width: "50%", height: 32 }} />
                    <IonSkeletonText animated style={{ width: "30%", height: 20, borderRadius: 999 }} />
                    <IonSkeletonText animated style={{ width: "80%", height: 48 }} />
                </div>
            </div>
            <div className="bento-tile">
                <IonSkeletonText animated style={{ width: "40%", height: 16 }} />
                <IonSkeletonText animated style={{ width: "70%", height: 28, borderRadius: 999 }} />
            </div>
            <div className="bento-tile bento-wide">
                <IonSkeletonText animated style={{ width: "100%", height: 140 }} />
            </div>
        </div>
    );
}

function Hero({ pokemon }: { pokemon: ApiPokemon }) {
    const sprites = useMemo(() => buildSprites(pokemon.sprites), [pokemon.sprites]);
    const types = pokemon.types.slice().sort((a, b) => a.slot - b.slot);
    const metrics: Array<[string, string]> = [
        ["ID", `#${pokemon.id}`],
        ["Height", `${pokemon.height} dm`],
        ["Weight", `${pokemon.weight} hg`],
        ["Base exp", String(pokemon.base_experience ?? "—")],
    ];

    return (
        <div className="bento-tile bento-hero">
            <SpriteCarousel
                key={pokemon.id}
                sprites={sprites}
                fallbackUrl={spriteUrl(pokemon.id)}
                pokemonName={pokemon.name}
            />
            <div className="hero-right">
                <h1 className="hero-title">{pokemon.name}</h1>
                <div className="types">
                    {types.map(({ type }) => (
                        <TypeBadge key={type.name} type={type.name} />
                    ))}
                </div>
                <div className="hero-metrics">
                    {metrics.map(([label, value]) => (
                        <div className="metric" key={label}>
                            <div className="metric-label">{label}</div>
                            <div className="metric-value">{value}</div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

export default function Detail() {
    const { name } = useParams<{ name: string }>();
    const { pokemon, species, error, retry } = usePokemonDetail(name);
    const [battleTab, setBattleTab] = useState<BattleTab>("stats");
    const [speciesTab, setSpeciesTab] = useState<SpeciesTab>("evolution");

    useLegendaryFavicon(species?.isLegendary ?? false);

    const cries = (pokemon as (ApiPokemon & WithCries) | null)?.cries;
    const cry = cries?.latest || cries?.legacy;

    return (
        <IonPage className="detail-page">
            <IonContent className="detail-content">
                <div className="detail-shell">
                    <div className="detail-topbar">
                        <IonButton routerLink="/" fill="clear">
                            ← Back
                        </IonButton>
                    </div>

                    {error && (
                        <div role="alert">
                            <p>Unable to load this Pokémon.</p>
                            <IonButton size="small" fill="outline" onClick={retry}>
                                Retry
                            </IonButton>
                        </div>
                    )}

                    {!error && !pokemon && <DetailSkeleton />}

                    {pokemon && (
                        <div className="bento-grid">
                            <Hero pokemon={pokemon} />

                            <Tile title="Abilities">
                                <div className="chips-wrap">
                                    {pokemon.abilities
                                        .slice()
                                        .sort((a, b) => a.slot - b.slot)
                                        .map((a) => (
                                            <IonChip className="chip-static" key={`${a.ability.name}-${a.slot}`}>
                                                {a.ability.name}
                                                {a.is_hidden ? " (hidden)" : ""}
                                            </IonChip>
                                        ))}
                                </div>
                            </Tile>

                            {pokemon.held_items.length > 0 && (
                                <Tile title="Held items">
                                    <div className="chips-wrap">
                                        {pokemon.held_items.map((h) => (
                                            <IonChip className="chip-static" key={h.item.name}>
                                                {h.item.name}
                                            </IonChip>
                                        ))}
                                    </div>
                                </Tile>
                            )}

                            {cry && (
                                <Tile title="Make it speak !">
                                    <audio controls preload="none" src={cry} />
                                </Tile>
                            )}

                            <Tile title="Battle" wide>
                                <div className="detail-tabs">
                                    <IonSegment
                                        value={battleTab}
                                        onIonChange={(e) => setBattleTab(e.detail.value as BattleTab)}
                                    >
                                        <IonSegmentButton value="stats">
                                            <IonLabel>Stats</IonLabel>
                                        </IonSegmentButton>
                                        <IonSegmentButton value="moves">
                                            <IonLabel>Moves</IonLabel>
                                        </IonSegmentButton>
                                    </IonSegment>
                                </div>

                                {battleTab === "stats" && (
                                    <div className="stats">
                                        <div className="tile-title">Stats</div>
                                        {pokemon.stats.map(({ stat, base_stat }) => (
                                            <div key={stat.name} className="stat-row">
                                                <span className="stat-name">{stat.name}</span>
                                                <span className="stat-value">{base_stat}</span>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {battleTab === "moves" && <MovesPanel key={pokemon.id} moves={pokemon.moves} />}
                            </Tile>

                            <Tile title="Species" wide>
                                <div className="detail-tabs">
                                    <IonSegment
                                        value={speciesTab}
                                        onIonChange={(e) => setSpeciesTab(e.detail.value as SpeciesTab)}
                                    >
                                        <IonSegmentButton value="evolution">
                                            <IonLabel>Evolution</IonLabel>
                                        </IonSegmentButton>
                                        <IonSegmentButton value="forms">
                                            <IonLabel>Forms</IonLabel>
                                        </IonSegmentButton>
                                    </IonSegment>
                                </div>

                                {speciesTab === "evolution" && (
                                    <EvolutionPanel paths={species ? species.evolutionPaths : null} />
                                )}
                                {speciesTab === "forms" && (
                                    <FormsPanel varieties={species ? species.varieties : null} />
                                )}
                            </Tile>
                        </div>
                    )}

                    {pokemon && !species && (
                        <p className="empty-tile" role="status">
                            <IonSpinner name="dots" /> Loading species data…
                        </p>
                    )}
                </div>
            </IonContent>
        </IonPage>
    );
}
