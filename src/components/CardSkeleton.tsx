import { IonCard, IonCardContent, IonSkeletonText } from "@ionic/react";

/** Placeholder d'une carte Pokémon, de même taille que `Card` pour éviter tout saut de mise en page. */
export default function CardSkeleton() {
    return (
        <IonCard className="pokemon-card" aria-hidden="true">
            <IonSkeletonText
                animated
                style={{ width: 120, height: 120, borderRadius: 12, margin: "0 auto 10px" }}
            />
            <IonCardContent className="card-content">
                <IonSkeletonText animated style={{ width: "60%", height: 16, margin: "0 auto" }} />
                <div className="card-types">
                    <IonSkeletonText animated style={{ width: 64, height: 18, borderRadius: 999 }} />
                </div>
            </IonCardContent>
        </IonCard>
    );
}
