import { useState } from "react";
import { IonButton } from "@ionic/react";
import type { Pokemon, Team } from "../../types/models";
import TeamAnalysis from "./TeamAnalysis";

type TeamListProps = {
    teams: Team[];
    onCreate: () => void;
    onRandom: () => void;
    onEdit: (team: Team) => void;
    onDelete: (team: Team) => void;
    onSelectPokemon: (pokemon: Pokemon) => void;
};

function TeamCard({
    team,
    onEdit,
    onDelete,
    onSelectPokemon,
}: Pick<TeamListProps, "onEdit" | "onDelete" | "onSelectPokemon"> & { team: Team }) {
    const [showAnalysis, setShowAnalysis] = useState(false);

    return (
        <div className="team-card">
            <h2>{team.name}</h2>
            <p>{team.pokemons.length} Pokémon</p>
            <div className="team-pokemon-list">
                {team.pokemons.map((poke) => (
                    <button
                        key={poke.id}
                        type="button"
                        className="team-pokemon-mini"
                        onClick={() => onSelectPokemon(poke)}
                        aria-label={`View ${poke.name}`}
                    >
                        <img src={poke.image} alt={poke.name} loading="lazy" decoding="async" />
                    </button>
                ))}
            </div>

            {showAnalysis && <TeamAnalysis pokemons={team.pokemons} />}

            <div className="team-actions">
                <IonButton
                    className="teams-mini-btn"
                    size="small"
                    fill="outline"
                    aria-expanded={showAnalysis}
                    onClick={() => setShowAnalysis((v) => !v)}
                >
                    {showAnalysis ? "Hide analysis" : "Analysis"}
                </IonButton>
                <IonButton className="teams-mini-btn" size="small" onClick={() => onEdit(team)}>
                    Edit
                </IonButton>
                <IonButton
                    className="teams-mini-btn"
                    size="small"
                    color="danger"
                    onClick={() => onDelete(team)}
                >
                    Delete
                </IonButton>
            </div>
        </div>
    );
}

export default function TeamList({ teams, onCreate, onRandom, ...handlers }: TeamListProps) {
    return (
        <>
            <div className="teams-header">
                <h1>My Teams</h1>
                <IonButton className="teams-header-btn" color="danger" onClick={onCreate}>
                    Create New Team
                </IonButton>
                <IonButton className="teams-header-btn" color="secondary" onClick={onRandom}>
                    Generate Random Team
                </IonButton>
            </div>

            {teams.length === 0 ? (
                <div className="empty-message">No teams yet. Create one!</div>
            ) : (
                <div className="teams-grid">
                    {teams.map((team) => (
                        <TeamCard key={team.id} team={team} {...handlers} />
                    ))}
                </div>
            )}
        </>
    );
}
