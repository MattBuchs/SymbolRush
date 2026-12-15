"use client";

import Countdown from "@/components/ui/Countdown";
import SymbolCard from "@/components/ui/SymbolCard";
import { PauseIcon } from "@/components/ui/icons";
import { rivalGoal } from "@/game/challenge";
import { formatNumber, formatTime } from "@/game/format";
import { rushLevel } from "@/game/modes";
import { comboMultiplier, createSolo, RUSH_MAX_MS } from "@/game/solo";
import { useMatch } from "@/hooks/useMatch";
import PauseDialog from "./PauseDialog";

const JOKERS = [
    { id: "focus", icon: "🔍", name: "Loupe", help: "Ne garde que trois symboles" },
    { id: "freeze", icon: "❄️", name: "Gel", help: "Arrête le temps 6 secondes" },
];

export default function SoloGame({ config, onFinish, onRestart, onQuit }) {
    const match = useMatch(() => createSolo(config), onFinish);
    const { engine, state, hidden } = match;
    const { round, phase, left, combo, gain, hit, wrong, keep } = state;
    const isRush = config.mode === "rush";
    const moving = phase === "moving";
    const onPick = engine.pick;

    return (
        <main
            className="backdrop flex h-dvh flex-col items-center overflow-hidden px-3 pb-3 pt-2"
            data-mode={config.mode}
            style={{ "--hud": isRush ? "168px" : "92px" }}
        >
            <header className="flex w-full max-w-5xl flex-none items-center gap-3 py-2">
                <button
                    type="button"
                    className="btn btn-icon flex-none"
                    onClick={match.pause}
                    aria-label="Mettre en pause"
                >
                    <PauseIcon />
                </button>
                {isRush ? <RushClock state={state} rival={config.rival} /> : <PlainClock state={state} config={config} />}
            </header>

            {isRush && (
                <div className="flex w-full max-w-5xl flex-none items-center justify-between gap-3 pb-2">
                    <p className="display whitespace-nowrap text-2xl">
                        Palier {round.level}
                        {combo >= 5 && (
                            <span key={comboMultiplier(combo)} className="count ml-3 inline-block rounded-lg bg-ink px-2 py-1 text-gold">
                                ×{formatNumber(comboMultiplier(combo))}
                            </span>
                        )}
                    </p>
                    {config.rival && (
                        <p className="ml-auto hidden font-bold sm:block">
                            {config.rival.name} : {rivalGoal(config)}
                        </p>
                    )}
                    <Jokers state={state} disabled={hidden} onUse={engine.joker} />
                </div>
            )}

            <div className="relative grid w-full flex-1 place-items-center">
                <div className="stage stage-pair">
                    <SymbolCard
                        key={`target-${round.target.id}`}
                        card={round.target}
                        label="Première carte"
                        onPick={onPick}
                        hit={hit}
                        wrong={wrong}
                        keep={keep}
                        down={hidden}
                        spin={round.spin}
                        mono={round.mono}
                        className={round.fresh && !moving ? "deal" : ""}
                    />
                    <SymbolCard
                        key={`hand-${round.hand.id}`}
                        card={round.hand}
                        label="Deuxième carte"
                        onPick={onPick}
                        hit={hit}
                        wrong={wrong}
                        keep={keep}
                        down={hidden}
                        spin={round.spin && "reverse"}
                        mono={round.mono}
                        className={moving ? "fly to-first" : wrong ? "shake" : "deal"}
                    />
                </div>
                {gain && (
                    <p
                        key={gain.id}
                        className={`gain display pointer-events-none absolute left-1/2 top-1/2 z-20 rounded-xl border-[3px] border-ink px-4 py-2 text-4xl ${gain.bad ? "bg-coral" : "bg-gold"}`}
                        role="status"
                    >
                        {gain.text}
                    </p>
                )}
                {isRush && round.level > 1 && (
                    <p
                        key={round.level}
                        className="banner display pointer-events-none absolute inset-x-0 top-1/2 z-20 -mt-12 bg-ink py-6 text-center text-4xl text-gold sm:text-6xl"
                        role="status"
                    >
                        {rushLevel(round.level).label}
                    </p>
                )}
            </div>

            {!match.started && <Countdown onDone={match.start} />}
            {phase === "over" && left === 0 && (
                <p className="count display pointer-events-none fixed inset-x-0 top-1/2 z-30 -mt-12 bg-ink py-6 text-center text-5xl text-gold" role="status">
                    Temps écoulé !
                </p>
            )}
            {match.paused && (
                <PauseDialog onResume={match.resume} onRestart={onRestart} onQuit={onQuit} />
            )}
        </main>
    );
}

function RushClock({ state, rival }) {
    const { left, score, frozen } = state;
    const urgent = left < 10000 && !frozen;
    return (
        <>
            <div className={`relative h-11 flex-1 overflow-hidden rounded-2xl border-[3px] border-ink bg-paper ${urgent ? "urgent" : ""}`}>
                <div
                    className={`h-full origin-left ${frozen ? "bg-sky" : "bg-gold"}`}
                    style={{ transform: `scaleX(${left / RUSH_MAX_MS})` }}
                />
                <span className="display absolute inset-0 grid place-items-center text-2xl tabular-nums" role="timer">
                    {frozen ? `Gelé ${Math.ceil(frozen / 1000)} s` : formatTime(left)}
                </span>
            </div>
            <span className="display min-w-20 flex-none text-right text-4xl tabular-nums">
                {formatNumber(score)}
                {rival && (
                    <span className="block font-body text-xs font-bold not-italic sm:hidden">
                        sur {formatNumber(rival.value)}
                    </span>
                )}
            </span>
        </>
    );
}

function PlainClock({ state, config }) {
    const remaining = config.count - state.marks.length;
    return (
        <>
            <p className="display flex-1 text-4xl tabular-nums" role="timer">
                {config.zen ? "Sans chrono" : formatTime(state.left ?? state.elapsed)}
                {config.rival && (
                    <span className="block pt-1 text-lg">
                        {config.rival.name} : {rivalGoal(config)}
                    </span>
                )}
            </p>
            <p className="display text-2xl tabular-nums">
                {remaining} {remaining > 1 ? "cartes" : "carte"}
            </p>
        </>
    );
}

function Jokers({ state, disabled, onUse }) {
    return (
        <div className="flex gap-2">
            {JOKERS.map(({ id, icon, name, help }) => (
                <button
                    key={id}
                    type="button"
                    className="btn gap-1.5 px-3 py-1 text-lg"
                    disabled={disabled || !state.jokers[id]}
                    onClick={() => onUse(id)}
                    title={help}
                    aria-label={`${name}, ${state.jokers[id]} restant. ${help}.`}
                >
                    <span aria-hidden="true">{icon}</span>
                    {name} {state.jokers[id]}
                </button>
            ))}
        </div>
    );
}
