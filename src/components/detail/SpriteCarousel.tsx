import { useState } from "react";
import { IonButton } from "@ionic/react";
import type { SpriteItem } from "../../lib/sprites";

type SpriteCarouselProps = { sprites: SpriteItem[]; fallbackUrl: string; pokemonName: string };

export default function SpriteCarousel({ sprites, fallbackUrl, pokemonName }: SpriteCarouselProps) {
    const [index, setIndex] = useState(0);
    const safeIndex = sprites.length === 0 ? 0 : Math.min(index, sprites.length - 1);
    const active = sprites[safeIndex] ?? { label: "Sprite", url: fallbackUrl };
    const canSwitch = sprites.length > 1;

    return (
        <div className="sprite-carousel">
            <img src={active.url} alt={`${pokemonName} sprite`} className="detail-image" decoding="async" />
            <div className="sprite-controls">
                <IonButton
                    fill="outline"
                    size="small"
                    disabled={!canSwitch}
                    aria-label="Previous sprite"
                    onClick={() => setIndex((i) => (i - 1 + sprites.length) % sprites.length)}
                >
                    ◀
                </IonButton>
                <div className="sprite-meta">
                    <div className="sprite-label">{active.label}</div>
                    {sprites.length > 0 && (
                        <div className="sprite-count">
                            {safeIndex + 1}/{sprites.length}
                        </div>
                    )}
                </div>
                <IonButton
                    fill="outline"
                    size="small"
                    disabled={!canSwitch}
                    aria-label="Next sprite"
                    onClick={() => setIndex((i) => (i + 1) % sprites.length)}
                >
                    ▶
                </IonButton>
            </div>
        </div>
    );
}
