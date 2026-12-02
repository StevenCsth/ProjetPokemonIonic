import { memo } from "react";
import { IonCard, IonCardContent, IonSkeletonText } from "@ionic/react";
import TypeBadge from "./TypeBadge";
import { typeColor } from "../lib/color";
import "./Card.css";

type CardProps = {
    name: string;
    image: string;
    /** `undefined` = types en cours de chargement (affiche un skeleton). */
    types?: string[];
    onSelect?: (name: string) => void;
};

function Card({ name, image, types, onSelect }: CardProps) {
    const tint = types?.[0] ? typeColor(types[0]) : undefined;

    return (
        <IonCard
            className="pokemon-card"
            button={Boolean(onSelect)}
            onClick={onSelect ? () => onSelect(name) : undefined}
            style={tint ? ({ "--card-tint": tint } as React.CSSProperties) : undefined}
        >
            <img
                src={image}
                alt={name}
                className="card-image"
                width={120}
                height={120}
                loading="lazy"
                decoding="async"
            />
            <IonCardContent className="card-content">
                <h2 className="card-title">{name}</h2>
                <div className="card-types">
                    {types === undefined ? (
                        <IonSkeletonText animated style={{ width: 64, height: 18, borderRadius: 999 }} />
                    ) : (
                        types.map((t) => <TypeBadge key={t} type={t} className="card-type" />)
                    )}
                </div>
            </IonCardContent>
        </IonCard>
    );
}

export default memo(Card);
