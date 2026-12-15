"use client";

import { useCallback } from "react";
import Countdown from "@/components/ui/Countdown";
import SymbolCard from "@/components/ui/SymbolCard";
import { PauseIcon } from "@/components/ui/icons";
import { createTable, TABLE_MOVE_MS } from "@/game/table";
import { useMatch } from "@/hooks/useMatch";
import PauseDialog from "./PauseDialog";

export default function ArenaGame({ config, onFinish, onRestart, onQuit }) {
    const match = useMatch(() => createTable(config), onFinish);
    const { engine, state, hidden } = match;
    const { center, hands, players, scores, winner, hit, phase } = state;
    const moving = phase === "moving";
    const iWon = winner === 0;
    const best = Math.max(...scores);

    const onPick = useCallback((symbol) => engine.pick(0, symbol), [engine]);

    return (
        <main
            className="backdrop flex h-dvh flex-col items-center overflow-hidden px-3 pb-3 pt-2"
            data-mode="arena"
            style={{ "--hud": "150px", "--fly-ms": `${TABLE_MOVE_MS}ms` }}
        >
            <header className="flex w-full max-w-5xl flex-none items-center gap-2 py-2">
                <button
                    type="button"
                    className="btn btn-icon flex-none"
                    onClick={match.pause}
                    aria-label="Mettre en pause"
                >
                    <PauseIcon />
                </button>
                <ul className="grid flex-1 grid-cols-4 gap-1.5 sm:gap-3">
                    {players.map((player, i) => (
                        <li
                            key={player.name}
                            className={`flex items-center justify-center gap-1.5 rounded-2xl border-[3px] border-ink py-1.5 transition-colors sm:gap-3 ${winner === i ? "bg-gold" : "bg-paper"}`}
                        >
                            <span className="text-xl sm:text-2xl" aria-hidden="true">
                                {best > 0 && scores[i] === best ? "👑" : player.avatar}
                            </span>
                            <span className="hidden font-bold sm:inline">{player.name}</span>
                            <span className="sr-only sm:hidden">{player.name}</span>
                            <span className="display text-2xl tabular-nums">{scores[i]}</span>
                        </li>
                    ))}
                </ul>
            </header>
            <p className="display flex h-9 flex-none items-center text-xl" role="status">
                {moving
                    ? iWon
                        ? "Bien vu, la carte est pour toi !"
                        : `${players[winner].name} a trouvé ${hit}`
                    : state.locked[0]
                      ? "Raté, attends un instant…"
                      : `Encore ${state.rounds - state.index} au centre`}
            </p>

            <div className="grid w-full flex-1 place-items-center">
                <div className="stage stage-pair">
                    <SymbolCard
                        key={`center-${center.id}`}
                        card={center}
                        label="Carte du centre"
                        onPick={onPick}
                        hit={hit}
                        wrong={state.wrong[0]}
                        down={hidden}
                        className={moving ? `fly ${iWon ? "to-second" : "to-bots"}` : "deal"}
                    />
                    <SymbolCard
                        key={`hand-${hands[0].id}`}
                        card={hands[0]}
                        label="Ta carte"
                        onPick={onPick}
                        hit={iWon ? hit : null}
                        wrong={state.wrong[0]}
                        down={hidden}
                        className={state.locked[0] ? "shake opacity-70" : ""}
                    />
                </div>
            </div>

            {!match.started && <Countdown onDone={match.start} />}
            {match.paused && (
                <PauseDialog onResume={match.resume} onRestart={onRestart} onQuit={onQuit} />
            )}
        </main>
    );
}
