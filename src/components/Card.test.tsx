import { fireEvent, render, screen } from "@testing-library/react";
import Card from "./Card";

describe("Card", () => {
  it("affiche le nom, l'image et les types", () => {
    render(<Card name="bulbasaur" image="b.png" types={["grass", "poison"]} />);
    expect(screen.getByRole("heading", { name: "bulbasaur" })).toBeInTheDocument();
    expect(screen.getByAltText("bulbasaur")).toHaveAttribute("src", "b.png");
    expect(screen.getByText("grass")).toBeInTheDocument();
    expect(screen.getByText("poison")).toBeInTheDocument();
  });

  it("n'affiche pas de type tant qu'ils ne sont pas chargés", () => {
    render(<Card name="bulbasaur" image="b.png" />);
    expect(screen.queryByText("grass")).not.toBeInTheDocument();
  });

  it("appelle onSelect avec le nom du Pokémon au clic", () => {
    const onSelect = vi.fn();
    const { container } = render(<Card name="pikachu" image="p.png" types={["electric"]} onSelect={onSelect} />);
    fireEvent.click(container.querySelector("ion-card") as HTMLElement);
    expect(onSelect).toHaveBeenCalledWith("pikachu");
  });
});
