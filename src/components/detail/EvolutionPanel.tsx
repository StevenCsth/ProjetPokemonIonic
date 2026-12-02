import { IonSkeletonText } from "@ionic/react";
import { useHistory } from "react-router-dom";
import type { EvolutionNode } from "../../lib/evolution";
import { spriteUrl } from "../../lib/pokemon";
import type { Variety } from "../../hooks/usePokemonDetail";

/** `null` = espèce en cours de chargement. */
export function EvolutionPanel({ paths }: { paths: EvolutionNode[][] | null }) {
    const history = useHistory();

    return (
        <div className="stats">
            <div className="tile-title">Evolution line</div>
            {paths === null ? (
                <IonSkeletonText animated style={{ width: "100%", height: 90, borderRadius: 12 }} />
            ) : paths.length === 0 ? (
                <div className="empty-tile">No evolution data.</div>
            ) : (
                <div className="evo-list">
                    {paths.map((path, idx) => (
                        <div className="evo-path" key={idx}>
                            {path.map((node, i) => (
                                <span key={`${node.name}-${i}`} className="evo-node">
                                    <button
                                        type="button"
                                        className="poke-mini"
                                        onClick={() => history.push(`/pokemon/${node.id}`)}
                                    >
                                        <img
                                            src={spriteUrl(node.id)}
                                            alt={node.name}
                                            className="poke-mini-img"
                                            loading="lazy"
                                            decoding="async"
                                        />
                                        <span className="poke-mini-name">{node.name}</span>
                                    </button>
                                    {i < path.length - 1 && <span className="evo-arrow">→</span>}
                                </span>
                            ))}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export function FormsPanel({ varieties }: { varieties: Variety[] | null }) {
    const history = useHistory();
    const alternates = varieties?.filter((v) => !v.isDefault) ?? [];

    return (
        <div className="stats">
            <div className="tile-title">Alternate forms</div>
            {varieties === null ? (
                <IonSkeletonText animated style={{ width: "100%", height: 90, borderRadius: 12 }} />
            ) : alternates.length === 0 ? (
                <div className="empty-tile">No alternate forms.</div>
            ) : (
                <div className="forms-grid">
                    {alternates.map((v) => (
                        <button
                            key={v.name}
                            type="button"
                            className="form-card"
                            onClick={() => history.push(`/pokemon/${v.name}`)}
                        >
                            <img
                                src={spriteUrl(v.id)}
                                alt={v.name}
                                className="form-img"
                                loading="lazy"
                                decoding="async"
                            />
                            <div className="form-name">{v.name}</div>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
