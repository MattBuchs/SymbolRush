"use client";

import { useMemo } from "react";
import Countdown from "@/components/ui/Countdown";
import SymbolCard from "@/components/ui/SymbolCard";
import { PauseIcon } from "@/components/ui/icons";
import { createTable, DUEL_GOAL, TABLE_MOVE_MS } from "@/game/table";
import { useMatch } from "@/hooks/useMatch";
import PauseDialog from "./PauseDialog";

export default function DuelGame({ config, onFinish, onRestart, onQuit }) {
    const match = useMatch(() => createTable(config), onFinish);
    const { engine, state, hidden } = match;
    const { center, hands, scores, winner, hit, phase, locked, wrong } = state;
    const moving = phase === "moving";

    const picks = useMemo(
        () => [0, 1].map((player) => (symbol) => engine.pick(player, symbol)),
        [engine]
    );

    const playerCard = (i) => (
        <div className={`relative ${i === 1 ? "duel-top" : ""}`}>
            <SymbolCard
                key={hands[i].id}
                card={hands[i]}
                label={`Carte du joueur ${i + 1}`}
                onPick={picks[i]}
                hit={winner === i ? hit : null}
                wrong={wrong[i]}
                down={hidden}
                className={locked[i] ? "shake opacity-60" : ""}
            />
            <p
                className="display pointer-events-none absolute -left-1 bottom-0 grid h-14 w-14 place-items-center rounded-full border-[3px] border-ink bg-gold text-3xl tabular-nums"
                aria-label={`Joueur ${i + 1} : ${scores[i]} sur ${DUEL_GOAL}`}
            >
                {scores[i]}
            </p>
        </div>
    );

    return (
        <main
            className="backdrop relative grid h-dvh touch-none place-items-center overflow-hidden"
            data-mode="duel"
            style={{ "--fly-ms": `${TABLE_MOVE_MS}ms` }}
        >
            <div className="stage stage-duel">
                {playerCard(0)}
                <SymbolCard
                    key={center.id}
                    card={center}
                    label="Carte du centre"
                    hit={hit}
                    down={hidden}
                    className={moving ? `fly ${winner === 0 ? "to-p1" : "to-p2"}` : "deal"}
                />
                {playerCard(1)}
            </div>
            <button
                type="button"
                className="btn btn-icon absolute right-2 top-1/2 z-20 -translate-y-1/2 landscape:top-9"
                onClick={match.pause}
                aria-label="Mettre en pause"
            >
                <PauseIcon />
            </button>

            {!match.started && <Countdown onDone={match.start} />}
            {match.paused && (
                <PauseDialog onResume={match.resume} onRestart={onRestart} onQuit={onQuit} />
            )}
        </main>
    );
}
