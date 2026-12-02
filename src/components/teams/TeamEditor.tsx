import { useDeferredValue, useMemo, useState } from "react";
import {
    IonButton,
    IonCard,
    IonCardContent,
    IonInput,
    IonSearchbar,
    IonSkeletonText,
    useIonToast,
} from "@ionic/react";
import type { Pokemon, Team } from "../../types/models";
import { usePokemonList } from "../../hooks/usePokemonList";
import { toPokemon } from "../../lib/pokemon";
import { MAX_TEAM_SIZE, addToTeam, removeFromTeam, validateTeam } from "../../lib/teamRules";
import TeamAnalysis from "./TeamAnalysis";

const MAX_RESULTS = 15;

type TeamEditorProps = {
    /** Équipe à modifier ; absent = création. */
    team?: Team;
    onSave: (name: string, pokemons: Pokemon[]) => void;
    onCancel: () => void;
};

export default function TeamEditor({ team, onSave, onCancel }: TeamEditorProps) {
    const [presentToast] = useIonToast();
    const { pokemons: allPokemons, loading, error, retry } = usePokemonList();
    const [name, setName] = useState(team?.name ?? "");
    const [selected, setSelected] = useState<Pokemon[]>(team?.pokemons ?? []);
    const [search, setSearch] = useState("");
    const deferredSearch = useDeferredValue(search);

    const results = useMemo(() => {
        const term = deferredSearch.trim().toLowerCase();
        if (!term) return allPokemons.slice(0, MAX_RESULTS);
        return allPokemons.filter((p) => p.name.includes(term)).slice(0, MAX_RESULTS);
    }, [allPokemons, deferredSearch]);

    const notify = (message: string) =>
        presentToast({ message, duration: 1800, color: "warning", position: "top" });

    const handleAdd = (pokemon: Pokemon) => {
        const result = addToTeam(selected, pokemon);
        if (!result.ok) {
            notify(
                result.reason === "full"
                    ? `Maximum ${MAX_TEAM_SIZE} Pokémon per team!`
                    : "This Pokémon is already selected!"
            );
            return;
        }
        setSelected(result.team);
    };

    const handleSave = () => {
        const validation = validateTeam(name, selected);
        if (!validation.valid) {
            notify(validation.error);
            return;
        }
        onSave(name, selected);
    };

    return (
        <>
            <div className="form-header">
                <h2>{team ? "Edit Team" : "Create New Team"}</h2>
                <IonButton className="teams-link-btn" fill="clear" onClick={onCancel}>
                    ✕ Back
                </IonButton>
            </div>

            <div className="form-container">
                <div className="form-section">
                    <label htmlFor="team-name">Team Name</label>
                    <IonInput
                        id="team-name"
                        placeholder="Enter team name..."
                        value={name}
                        onIonInput={(e) => setName(String(e.detail.value ?? ""))}
                    />
                </div>

                <div className="form-section">
                    <label>Search & Add Pokémon</label>
                    <IonSearchbar
                        value={search}
                        onIonInput={(e) => setSearch(e.detail.value ?? "")}
                        placeholder="Search Pokémon..."
                        className="search-bar"
                    />

                    <div className="search-results">
                        {loading &&
                            Array.from({ length: 5 }, (_, i) => (
                                <div className="search-item" key={i} aria-hidden="true">
                                    <IonSkeletonText animated style={{ width: "50%", height: 16 }} />
                                </div>
                            ))}
                        {error && (
                            <div className="search-item">
                                <span>Unable to load Pokémon.</span>
                                <IonButton className="teams-mini-btn" size="small" onClick={retry}>
                                    Retry
                                </IonButton>
                            </div>
                        )}
                        {results.map((item) => (
                            <div
                                key={item.name}
                                className="search-item"
                                onClick={() => handleAdd(toPokemon(item))}
                            >
                                <span>{item.name}</span>
                                <IonButton className="teams-mini-btn" size="small">
                                    Add
                                </IonButton>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="form-section">
                    <h3>
                        Selected Pokémon ({selected.length}/{MAX_TEAM_SIZE})
                    </h3>
                    <div className="pokemon-list">
                        {selected.map((poke) => (
                            <IonCard key={poke.id} className="selected-card">
                                <img src={poke.image} alt={poke.name} />
                                <IonCardContent>
                                    <p>{poke.name}</p>
                                    <IonButton
                                        className="teams-mini-btn"
                                        size="small"
                                        color="danger"
                                        onClick={() => setSelected(removeFromTeam(selected, poke.id))}
                                    >
                                        Remove
                                    </IonButton>
                                </IonCardContent>
                            </IonCard>
                        ))}
                    </div>
                </div>

                <div className="form-section">
                    <h3>Team analysis</h3>
                    <TeamAnalysis pokemons={selected} />
                </div>

                <div className="form-actions">
                    <IonButton
                        className="teams-action-btn"
                        expand="block"
                        color="success"
                        onClick={handleSave}
                    >
                        Save Team
                    </IonButton>
                    <IonButton
                        className="teams-action-btn"
                        expand="block"
                        fill="outline"
                        onClick={onCancel}
                    >
                        Cancel
                    </IonButton>
                </div>
            </div>
        </>
    );
}
