import { useCallback, useEffect, useState } from "react";
import { IonButton, IonSkeletonText } from "@ionic/react";
import type { Pokemon } from "../../types/models";
import { usePokemonList } from "../../hooks/usePokemonList";
import { toPokemon } from "../../lib/pokemon";
import { pickRandom } from "../../lib/random";
import { MAX_TEAM_SIZE } from "../../lib/teamRules";
import TeamAnalysis from "./TeamAnalysis";

type RandomTeamViewProps = {
    onSave: (pokemons: Pokemon[]) => void;
    onCancel: () => void;
    onSelectPokemon: (pokemon: Pokemon) => void;
};

export default function RandomTeamView({ onSave, onCancel, onSelectPokemon }: RandomTeamViewProps) {
    const { pokemons: allPokemons, loading, error, retry } = usePokemonList();
    const [team, setTeam] = useState<Pokemon[]>([]);

    const generate = useCallback(() => {
        setTeam(pickRandom(allPokemons, MAX_TEAM_SIZE).map(toPokemon));
    }, [allPokemons]);

    useEffect(() => {
        if (allPokemons.length > 0) generate();
    }, [allPokemons, generate]);

    return (
        <>
            <div className="form-header">
                <h2>Generate Random Team</h2>
                <IonButton className="teams-link-btn" fill="clear" onClick={onCancel}>
                    ✕ Back
                </IonButton>
            </div>

            <div className="random-container">
                <h3>Your Random Team</h3>

                {error && (
                    <p>
                        Unable to load Pokémon.{" "}
                        <IonButton size="small" onClick={retry}>
                            Retry
                        </IonButton>
                    </p>
                )}

                <div className="team-pokemons" aria-busy={loading}>
                    {loading &&
                        Array.from({ length: MAX_TEAM_SIZE }, (_, i) => (
                            <div key={i} className="team-pokemon" aria-hidden="true">
                                <IonSkeletonText animated style={{ width: 96, height: 96, borderRadius: 12 }} />
                                <IonSkeletonText animated style={{ width: 64, height: 14 }} />
                            </div>
                        ))}
                    {team.map((poke) => (
                        <div
                            key={poke.id}
                            className="team-pokemon"
                            role="button"
                            tabIndex={0}
                            onClick={() => onSelectPokemon(poke)}
                            onKeyDown={(e) => e.key === "Enter" && onSelectPokemon(poke)}
                        >
                            <img src={poke.image} alt={poke.name} />
                            <p>{poke.name}</p>
                        </div>
                    ))}
                </div>

                {team.length > 0 && <TeamAnalysis pokemons={team} />}

                <div className="random-actions">
                    <IonButton
                        className="teams-action-btn"
                        onClick={generate}
                        expand="block"
                        disabled={loading}
                    >
                        Generate New Team
                    </IonButton>
                    <IonButton
                        className="teams-action-btn"
                        onClick={() => onSave(team)}
                        color="success"
                        expand="block"
                        disabled={team.length === 0}
                    >
                        Save Team
                    </IonButton>
                </div>
            </div>
        </>
    );
}
