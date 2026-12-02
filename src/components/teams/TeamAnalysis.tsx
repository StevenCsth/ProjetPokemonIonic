import type { Pokemon } from "../../types/models";
import { useTeamTypes } from "../../hooks/useTeamTypes";
import TeamCoverage from "../TeamCoverage";

/** Charge les types de l'équipe puis affiche son analyse de couverture. */
export default function TeamAnalysis({ pokemons }: { pokemons: Pokemon[] }) {
    const memberTypes = useTeamTypes(pokemons);
    return <TeamCoverage memberTypes={memberTypes} />;
}
