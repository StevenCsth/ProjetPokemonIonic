import { render, screen } from "@testing-library/react";
import TeamCoverage from "./TeamCoverage";

describe("TeamCoverage", () => {
  it("affiche un skeleton pendant le chargement des types", () => {
    render(<TeamCoverage memberTypes={null} />);
    expect(screen.getByLabelText("Loading team analysis")).toBeInTheDocument();
  });

  it("invite à ajouter des Pokémon quand l'équipe est vide", () => {
    render(<TeamCoverage memberTypes={[]} />);
    expect(screen.getByText(/Add Pokémon to see/)).toBeInTheDocument();
  });

  it("signale les faiblesses communes de l'équipe", () => {
    render(<TeamCoverage memberTypes={[["fire"], ["rock"], ["ground"]]} />);
    const weakSection = screen.getByText("Weak to").parentElement as HTMLElement;
    expect(weakSection).toHaveTextContent("water");
  });

  it("affiche une ligne par type dans le tableau", () => {
    render(<TeamCoverage memberTypes={[["electric"]]} />);
    expect(screen.getAllByRole("row")).toHaveLength(19); // en-tête + 18 types
  });
});
