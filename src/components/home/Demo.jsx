"use client";

import { useCallback, useState } from "react";
import SymbolCard from "@/components/ui/SymbolCard";
import { commonSymbol, dealCards } from "@/game/deck";
import { getPack } from "@/game/packs";
import { play } from "@/hooks/sound";

// Mini-partie jouable dès l'arrivée : elle remplace le tutoriel.
// Graine fixe pour que le serveur et le navigateur affichent les mêmes cartes.
const ROUNDS = 30;
const CARDS = dealCards({
    seed: "accueil",
    size: 6,
    symbols: getPack("mix").symbols,
    count: ROUNDS + 1,
});

export default function Demo() {
    const [found, setFound] = useState(0);
    const [hit, setHit] = useState(null);
    const [wrong, setWrong] = useState(null);

    const first = CARDS[found % ROUNDS];
    const second = CARDS[(found % ROUNDS) + 1];

    const onPick = useCallback(
        (symbol) => {
            if (hit) return;
            if (symbol !== commonSymbol(first, second)) {
                play("wrong");
                setWrong(symbol);
                setTimeout(() => setWrong(null), 600);
                return;
            }
            play("good", { combo: found + 1 });
            setWrong(null);
            setHit(symbol);
            setTimeout(() => {
                setHit(null);
                setFound((n) => n + 1);
            }, 600);
        },
        [hit, first, second, found]
    );

    let message = "Un seul symbole est sur les deux cartes. Touche-le !";
    if (wrong) message = "Pas celui-là. Cherche encore.";
    else if (hit) message = "Exactement !";
    else if (found === 1) message = "Tu as compris le jeu. Encore une ?";
    else if (found > 1) message = `${found} trouvés. Et contre la montre ?`;

    const shared = { onPick, hit, wrong };
    return (
        <section aria-label="Essaie tout de suite" className="text-center">
            <div
                className="stage"
                style={{ "--c": "min(44vw, 17rem)", "--gap": "8px" }}
            >
                <SymbolCard
                    key={first.id}
                    card={first}
                    label="Première carte"
                    className="-rotate-3"
                    {...shared}
                />
                <SymbolCard
                    key={second.id}
                    card={second}
                    label="Deuxième carte"
                    className="mt-8 rotate-2"
                    {...shared}
                />
            </div>
            <p className="mt-5 text-lg font-bold" role="status">
                {message}
            </p>
        </section>
    );
}
