import { IonSkeletonText } from "@ionic/react";
import TypeBadge from "./TypeBadge";
import {
    TYPES,
    offensiveCoverage,
    teamDefense,
    teamWeaknesses,
    type PokemonType,
} from "../lib/typeChart";
import "./TeamCoverage.css";

type TeamCoverageProps = {
    /** Types de chaque membre de l'équipe ; `null` tant qu'ils sont en cours de chargement. */
    memberTypes: string[][] | null;
};

function TypeList({ title, types, empty }: { title: string; types: PokemonType[]; empty: string }) {
    return (
        <div className="coverage-block">
            <h4>{title}</h4>
            {types.length === 0 ? (
                <p className="coverage-empty">{empty}</p>
            ) : (
                <div className="coverage-badges">
                    {types.map((t) => (
                        <TypeBadge key={t} type={t} className="card-type" />
                    ))}
                </div>
            )}
        </div>
    );
}

/** Analyse défensive et offensive d'une équipe : forces et faiblesses face aux 18 types. */
export default function TeamCoverage({ memberTypes }: TeamCoverageProps) {
    if (memberTypes === null) {
        return (
            <div className="team-coverage" aria-busy="true" aria-label="Loading team analysis">
                <IonSkeletonText animated style={{ width: "40%", height: 16 }} />
                <IonSkeletonText animated style={{ width: "100%", height: 80, borderRadius: 10 }} />
            </div>
        );
    }

    if (memberTypes.length === 0) {
        return (
            <div className="team-coverage">
                <p className="coverage-empty">Add Pokémon to see your team's strengths and weaknesses.</p>
            </div>
        );
    }

    const defense = teamDefense(memberTypes);
    const weaknesses = teamWeaknesses(memberTypes);
    const covered = offensiveCoverage(memberTypes);
    const notCovered = TYPES.filter((t) => !covered.includes(t));

    return (
        <div className="team-coverage">
            <TypeList
                title="Weak to"
                types={weaknesses}
                empty="No major weakness. Nice balance!"
            />
            <TypeList
                title="Resists or immune to"
                types={TYPES.filter((t) => defense[t].resist + defense[t].immune > defense[t].weak)}
                empty="No real resistance."
            />
            <TypeList
                title="Hits super effectively"
                types={covered}
                empty="No super effective coverage."
            />
            {notCovered.length > 0 && covered.length > 0 && (
                <TypeList title="Not covered" types={notCovered} empty="" />
            )}

            <table className="coverage-table">
                <thead>
                    <tr>
                        <th>Attack</th>
                        <th>Weak</th>
                        <th>Resist</th>
                        <th>Immune</th>
                    </tr>
                </thead>
                <tbody>
                    {TYPES.map((t) => (
                        <tr key={t} className={weaknesses.includes(t) ? "is-weak" : undefined}>
                            <td>
                                <TypeBadge type={t} className="card-type" />
                            </td>
                            <td>{defense[t].weak || "·"}</td>
                            <td>{defense[t].resist || "·"}</td>
                            <td>{defense[t].immune || "·"}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
