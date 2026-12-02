import { useState } from "react";
import { IonPage, IonContent, IonButton, IonModal, IonAlert } from "@ionic/react";
import { useHistory } from "react-router-dom";
import RandomTeamView from "../components/teams/RandomTeamView";
import TeamEditor from "../components/teams/TeamEditor";
import TeamList from "../components/teams/TeamList";
import { useTeams } from "../hooks/useTeams";
import type { Pokemon, Team } from "../types/models";
import "./Teams.css";

type View = { name: "list" } | { name: "editor"; team?: Team } | { name: "random" };

export default function Teams() {
    const history = useHistory();
    const { teams, addTeam, updateTeam, deleteTeam } = useTeams();
    const [view, setView] = useState<View>({ name: "list" });
    const [previewPokemon, setPreviewPokemon] = useState<Pokemon | null>(null);
    const [teamToDelete, setTeamToDelete] = useState<Team | null>(null);
    const [randomTeamToSave, setRandomTeamToSave] = useState<Pokemon[] | null>(null);

    const backToList = () => setView({ name: "list" });

    const handleSaveEditor = (name: string, pokemons: Pokemon[]) => {
        if (view.name === "editor" && view.team) updateTeam(view.team.id, name, pokemons);
        else addTeam(name, pokemons);
        backToList();
    };

    return (
        <IonPage className="teams-page">
            <IonContent className="teams-content">
                {view.name === "list" && (
                    <TeamList
                        teams={teams}
                        onCreate={() => setView({ name: "editor" })}
                        onRandom={() => setView({ name: "random" })}
                        onEdit={(team) => setView({ name: "editor", team })}
                        onDelete={setTeamToDelete}
                        onSelectPokemon={setPreviewPokemon}
                    />
                )}

                {view.name === "editor" && (
                    <TeamEditor team={view.team} onSave={handleSaveEditor} onCancel={backToList} />
                )}

                {view.name === "random" && (
                    <RandomTeamView
                        onSave={setRandomTeamToSave}
                        onCancel={backToList}
                        onSelectPokemon={setPreviewPokemon}
                    />
                )}

                <IonModal isOpen={previewPokemon !== null} onDidDismiss={() => setPreviewPokemon(null)}>
                    {previewPokemon && (
                        <IonContent>
                            <div className="detail-modal">
                                <IonButton fill="clear" onClick={() => setPreviewPokemon(null)}>
                                    ✕ Close
                                </IonButton>
                                <img
                                    src={previewPokemon.image}
                                    alt={previewPokemon.name}
                                    className="detail-image"
                                />
                                <h2>{previewPokemon.name}</h2>
                                <p>#{previewPokemon.id}</p>
                                <IonButton
                                    onClick={() => {
                                        const { name } = previewPokemon;
                                        setPreviewPokemon(null);
                                        history.push(`/pokemon/${name}`);
                                    }}
                                >
                                    Full details
                                </IonButton>
                            </div>
                        </IonContent>
                    )}
                </IonModal>

                <IonAlert
                    isOpen={teamToDelete !== null}
                    header="Delete this team?"
                    message="This action cannot be undone."
                    buttons={[
                        { text: "Cancel", role: "cancel" },
                        {
                            text: "Delete",
                            role: "destructive",
                            handler: () => {
                                if (teamToDelete) deleteTeam(teamToDelete.id);
                            },
                        },
                    ]}
                    onDidDismiss={() => setTeamToDelete(null)}
                />

                <IonAlert
                    isOpen={randomTeamToSave !== null}
                    header="Team name"
                    inputs={[{ name: "teamName", type: "text", placeholder: "e.g. Kanto Team" }]}
                    buttons={[
                        { text: "Cancel", role: "cancel" },
                        {
                            text: "Save",
                            handler: (data: { teamName?: string }) => {
                                const name = (data.teamName ?? "").trim();
                                if (!name || !randomTeamToSave) return false;
                                addTeam(name, randomTeamToSave);
                                backToList();
                            },
                        },
                    ]}
                    onDidDismiss={() => setRandomTeamToSave(null)}
                />
            </IonContent>
        </IonPage>
    );
}
