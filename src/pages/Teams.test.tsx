import { MemoryRouter } from "react-router-dom";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import Teams from "./Teams";
import { STORAGE_KEY, loadTeams } from "../lib/teamStorage";

// L'API est mockée : aucun appel réseau dans les tests.
vi.mock("../api/pokeapi", () => ({
  getPokemonList: () =>
    Promise.resolve([
      { name: "charmander", url: "https://pokeapi.co/api/v2/pokemon/4/" },
      { name: "squirtle", url: "https://pokeapi.co/api/v2/pokemon/7/" },
      { name: "pikachu", url: "https://pokeapi.co/api/v2/pokemon/25/" },
    ]),
  getTypesIndex: () =>
    Promise.resolve({ charmander: ["fire"], squirtle: ["water"], pikachu: ["electric"] }),
}));

const savedTeam = {
  id: "t1",
  name: "Kanto",
  pokemons: [
    { id: 4, name: "charmander", image: "c.png" },
    { id: 25, name: "pikachu", image: "p.png" },
  ],
};

const renderTeams = () =>
  render(
    <MemoryRouter>
      <Teams />
    </MemoryRouter>
  );

describe("page Teams", () => {
  beforeEach(() => localStorage.clear());

  it("invite à créer une première équipe quand il n'y en a pas", () => {
    renderTeams();
    expect(screen.getByText("No teams yet. Create one!")).toBeInTheDocument();
  });

  it("affiche les équipes sauvegardées", () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([savedTeam]));
    renderTeams();
    expect(screen.getByRole("heading", { name: "Kanto" })).toBeInTheDocument();
    expect(screen.getByText("2 Pokémon")).toBeInTheDocument();
  });

  it("affiche l'analyse de couverture d'une équipe", async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([savedTeam]));
    renderTeams();

    fireEvent.click(screen.getByText("Analysis"));

    expect(await screen.findByText("Weak to")).toBeInTheDocument();
    // Feu + Électrik : tous deux faibles au sol, aucun ne résiste → le sol est signalé
    const weakSection = screen.getByText("Weak to").parentElement as HTMLElement;
    await waitFor(() => expect(within(weakSection).getByText("ground")).toBeInTheDocument());
  });

  it("crée une équipe depuis le formulaire", async () => {
    renderTeams();

    fireEvent.click(screen.getByText("Create New Team"));
    expect(screen.getByText("Selected Pokémon (0/6)")).toBeInTheDocument();

    fireEvent.click(await screen.findByText("squirtle"));
    expect(screen.getByText("Selected Pokémon (1/6)")).toBeInTheDocument();

    const nameInput = document.querySelector<HTMLElement>("ion-input")!;
    fireEvent(nameInput, new CustomEvent("ionInput", { detail: { value: "Ma team" } }));
    fireEvent.click(screen.getByText("Save Team"));

    await waitFor(() => expect(screen.getByRole("heading", { name: "Ma team" })).toBeInTheDocument());
    expect(loadTeams()).toMatchObject([{ name: "Ma team", pokemons: [{ id: 7, name: "squirtle" }] }]);
  });
});
