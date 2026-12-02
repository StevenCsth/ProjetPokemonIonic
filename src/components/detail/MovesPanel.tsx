import { useEffect, useMemo, useState } from "react";
import {
    IonAccordion,
    IonAccordionGroup,
    IonItem,
    IonLabel,
    IonSearchbar,
    IonSkeletonText,
} from "@ionic/react";
import type { Move, PokemonMove, VersionGroup } from "pokenode-ts";
import { getMove, getVersionGroup } from "../../api/pokeapi";
import TypeBadge from "../TypeBadge";

const PAGE_SIZE = 30;

function MoveDetails({ entry }: { entry: PokemonMove }) {
    const [move, setMove] = useState<Move | null>(null);
    const [versionGroups, setVersionGroups] = useState<Record<string, VersionGroup>>({});
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        let cancelled = false;
        getMove(entry.move.name)
            .then((data) => !cancelled && setMove(data))
            .catch(() => !cancelled && setFailed(true));

        const names = Array.from(new Set(entry.version_group_details.map((d) => d.version_group.name)));
        Promise.all(names.map((n) => getVersionGroup(n).catch(() => null))).then((groups) => {
            if (cancelled) return;
            const map: Record<string, VersionGroup> = {};
            for (const g of groups) if (g) map[g.name] = g;
            setVersionGroups(map);
        });
        return () => {
            cancelled = true;
        };
    }, [entry]);

    const effects = move?.effect_entries ?? [];
    const effect = effects.find((e) => e.language.name === "en") ?? effects[0];

    return (
        <>
            <div className="move-top">
                <span className="move-type-label">Type</span>
                {move ? (
                    <TypeBadge type={move.type.name} />
                ) : failed ? (
                    "—"
                ) : (
                    <IonSkeletonText animated style={{ width: 60, height: 18, borderRadius: 999 }} />
                )}
            </div>

            {move && (
                <div className="move-stats-grid">
                    <div><strong>Category</strong>: {move.damage_class?.name ?? "—"}</div>
                    <div><strong>Power</strong>: {move.power ?? "—"}</div>
                    <div><strong>Accuracy</strong>: {move.accuracy ?? "—"}</div>
                    <div><strong>PP</strong>: {move.pp ?? "—"}</div>
                    <div><strong>Priority</strong>: {move.priority}</div>
                </div>
            )}

            {effect?.short_effect && (
                <div className="move-effect">
                    <strong>Effect</strong>: {effect.short_effect}
                </div>
            )}

            {entry.version_group_details
                .slice()
                .sort((a, b) => a.version_group.name.localeCompare(b.version_group.name))
                .map((d, idx) => (
                    <div className="move-line" key={`${d.version_group.name}-${d.move_learn_method.name}-${idx}`}>
                        <div>
                            <strong>Generation</strong>: {versionGroups[d.version_group.name]?.generation.name ?? "…"}
                        </div>
                        <div><strong>Version group</strong>: {d.version_group.name}</div>
                        <div><strong>Method</strong>: {d.move_learn_method.name}</div>
                        <div>
                            <strong>Level</strong>: {d.level_learned_at > 0 ? `lvl ${d.level_learned_at}` : "—"}
                        </div>
                    </div>
                ))}
        </>
    );
}

/** Liste des attaques : chaque détail n'est chargé qu'à l'ouverture de l'attaque. */
export default function MovesPanel({ moves }: { moves: PokemonMove[] }) {
    const [search, setSearch] = useState("");
    const [openMove, setOpenMove] = useState<string | null>(null);
    const [visible, setVisible] = useState(PAGE_SIZE);

    const filtered = useMemo(() => {
        const term = search.trim().toLowerCase();
        return moves
            .filter((m) => m.move.name.includes(term))
            .sort((a, b) => a.move.name.localeCompare(b.move.name));
    }, [moves, search]);

    return (
        <div className="stats">
            <div className="tile-title">Moves</div>
            <IonSearchbar
                value={search}
                onIonInput={(e) => {
                    setSearch(e.detail.value ?? "");
                    setVisible(PAGE_SIZE);
                }}
                placeholder="Search a move…"
                className="search-bar"
            />
            <div className="moves-meta">{filtered.length} move(s)</div>

            <IonAccordionGroup
                value={openMove ?? undefined}
                onIonChange={(e) => setOpenMove((e.detail.value as string | undefined) ?? null)}
            >
                {filtered.slice(0, visible).map((entry) => (
                    <IonAccordion key={entry.move.name} value={entry.move.name}>
                        <IonItem slot="header">
                            <IonLabel className="move-title">{entry.move.name}</IonLabel>
                        </IonItem>
                        <div className="ion-padding" slot="content">
                            {openMove === entry.move.name && <MoveDetails entry={entry} />}
                        </div>
                    </IonAccordion>
                ))}
            </IonAccordionGroup>

            {visible < filtered.length && (
                <button type="button" className="poke-mini" onClick={() => setVisible((v) => v + PAGE_SIZE)}>
                    Show more ({filtered.length - visible} left)
                </button>
            )}
        </div>
    );
}
