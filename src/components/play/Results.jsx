"use client";

import { useState } from "react";
import {
    beatsRival,
    challengeUrl,
    rivalGoal,
    shareText,
    squares,
} from "@/game/challenge";
import { formatNumber, formatTime } from "@/game/format";
import { MODES } from "@/game/modes";
import { levelFromXp, xpForLevel } from "@/game/progress";
import { saveProgress, useProgress } from "@/hooks/useProgress";

function headline(result) {
    const { config, players, winner } = result;
    switch (config.mode) {
        case "rush":
            return {
                title: `${formatNumber(result.score)} pts`,
                sub: `Palier ${result.level} atteint`,
            };
        case "duel":
            return { title: `${players[winner].name} gagne !`, sub: "Terminé" };
        case "arena":
            if (result.won) {
                return { title: "Victoire !", sub: "Les robots sont battus" };
            }
            if (result.tie) {
                return { title: "Égalité !", sub: "À une carte près" };
            }
            return {
                title: `${players[winner].name} gagne`,
                sub: "Les robots ont été plus rapides",
            };
        default:
            if (!result.completed) {
                return {
                    title: `${result.found} sur ${config.count}`,
                    sub: "Temps écoulé",
                };
            }
            return {
                title: config.zen ? "Terminé !" : formatTime(result.timeMs),
                sub: `${config.count} cartes trouvées`,
            };
    }
}

export default function Results({ result, rewards, onReplay, onHome }) {
    const progress = useProgress();
    const { config } = result;
    const { mode, rival } = config;
    const { title, sub } = headline(result);
    const beaten = beatsRival(result);
    const canChallenge =
        mode === "rush" || (mode === "sprint" && result.completed);
    const celebrate =
        rewards.record ||
        rewards.official ||
        rewards.levelUp ||
        result.won ||
        beaten;

    return (
        <main
            className="backdrop relative flex min-h-dvh flex-col items-center justify-center gap-5 overflow-hidden px-4 py-8"
            // Le fond coupé en deux du duel n'a de sens que pendant la partie.
            data-mode={mode === "duel" ? undefined : mode}
        >
            {celebrate && <Confetti />}

            <div className="text-center">
                <p className="text-lg font-bold">
                    {MODES[mode].name} : {sub.toLowerCase()}
                </p>
                <h1 className="display mt-2 text-7xl tabular-nums sm:text-8xl">
                    {title}
                </h1>
                {rewards.record && (
                    <p className="display mt-4 inline-block -rotate-2 rounded-xl border-[3px] border-ink bg-gold px-4 py-2 text-2xl">
                        Nouveau record !
                    </p>
                )}
                {mode === "daily" && !rewards.official && (
                    <p className="mt-3 font-bold">
                        Essai pour le plaisir. Ton temps officiel reste{" "}
                        {formatTime(progress.daily.timeMs)}.
                    </p>
                )}
                {rival && (
                    <p className="mt-4 text-xl font-bold">
                        {beaten
                            ? `Tu bats ${rival.name} (${rivalGoal(config)}) !`
                            : `${rival.name} garde l'avantage avec ${rivalGoal(config)}.`}
                    </p>
                )}
            </div>

            <div className="panel w-full max-w-xl p-5 sm:p-6">
                {mode === "daily" && <Grid result={result} />}
                {result.scores ? (
                    <Ranking result={result} />
                ) : (
                    <Stats result={result} />
                )}
                <XpBar
                    xp={progress.xp}
                    gained={rewards.xp}
                    levelUp={rewards.levelUp}
                />
                <Unlocks rewards={rewards} />
            </div>

            <div className="flex w-full max-w-xl flex-col gap-4">
                <button
                    type="button"
                    autoFocus
                    className="btn bg-gold py-4 text-3xl"
                    onClick={onReplay}
                >
                    {mode === "duel" ? "Revanche" : "Rejouer"}
                </button>
                {(canChallenge || mode === "daily") && (
                    <Share
                        result={result}
                        canChallenge={canChallenge}
                        name={progress.name}
                    />
                )}
                <button type="button" className="btn" onClick={onHome}>
                    Retour à l&apos;accueil
                </button>
            </div>
        </main>
    );
}

function Grid({ result }) {
    const grid = squares(result.marks);
    return (
        <p
            className="mb-5 whitespace-nowrap text-center text-xl leading-tight sm:text-2xl"
            role="img"
            aria-label={`${result.marks.filter((m) => m === "miss").length} cartes avec erreur sur ${grid.length}`}
        >
            {grid.slice(0, 10).join("")}
            <br />
            {grid.slice(10).join("")}
        </p>
    );
}

function Stats({ result }) {
    const { averageMs } = result;
    const items = [
        ["Trouvés", result.found],
        ["Erreurs", result.errors],
        ["Meilleure série", result.bestCombo],
        ["Temps moyen", averageMs === null ? "–" : formatTime(averageMs)],
    ];
    return (
        <dl className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4 sm:gap-x-3">
            {items.map(([label, value]) => (
                <div key={label} className="flex flex-col-reverse justify-end">
                    <dt className="text-sm">{label}</dt>
                    <dd className="display text-3xl tabular-nums">{value}</dd>
                </div>
            ))}
        </dl>
    );
}

const BAR_COLORS = { Toi: "bg-gold", "Joueur 1": "bg-coral" };

function Ranking({ result }) {
    const rows = result.players
        .map((player, i) => ({ ...player, score: result.scores[i] }))
        .sort((a, b) => b.score - a.score);
    const max = Math.max(1, rows[0].score);
    return (
        <ol className="grid gap-2">
            {rows.map(({ name, avatar, score }) => (
                <li
                    key={name}
                    className="grid grid-cols-[6rem_1fr_2rem] items-center gap-3 font-bold"
                >
                    <span className="whitespace-nowrap">
                        {avatar} {name}
                    </span>
                    <span className="h-5 overflow-hidden rounded-full bg-ink/10">
                        <span
                            className={`block h-full rounded-full ${BAR_COLORS[name] ?? "bg-sky"}`}
                            style={{ width: `${(score / max) * 100}%` }}
                        />
                    </span>
                    <span className="display text-right text-2xl tabular-nums">
                        {score}
                    </span>
                </li>
            ))}
        </ol>
    );
}

function XpBar({ xp, gained, levelUp }) {
    const level = levelFromXp(xp);
    const from = xpForLevel(level);
    const to = xpForLevel(level + 1);
    return (
        <div className="mt-5 border-t-2 border-ink/10 pt-4">
            <p className="flex justify-between font-bold">
                <span>
                    Niveau {level}
                    {levelUp && " atteint !"}
                </span>
                <span className="tabular-nums">+{gained} XP</span>
            </p>
            <div className="mt-2 h-4 overflow-hidden rounded-full border-2 border-ink bg-white">
                <div
                    className="h-full bg-mint"
                    style={{ width: `${((xp - from) / (to - from)) * 100}%` }}
                />
            </div>
            <p className="mt-1 text-sm tabular-nums">
                Encore {to - xp} XP avant le niveau {level + 1}
            </p>
        </div>
    );
}

function Unlocks({ rewards }) {
    const items = [
        ...rewards.packs.map((pack) => ({
            id: pack.id,
            icon: pack.cover,
            name: `Pack ${pack.name} débloqué`,
            goal: "Choisis-le depuis l'accueil",
        })),
        ...rewards.badges,
    ];
    if (!items.length) return null;
    return (
        <ul className="mt-4 grid gap-2">
            {items.map(({ id, icon, name, goal }) => (
                <li
                    key={id}
                    className="flex items-center gap-3 rounded-2xl bg-gold/30 px-3 py-2"
                >
                    <span className="text-3xl" aria-hidden="true">
                        {icon}
                    </span>
                    <span>
                        <span className="block font-bold">{name}</span>
                        <span className="text-sm">{goal}</span>
                    </span>
                </li>
            ))}
        </ul>
    );
}

function Share({ result, canChallenge, name }) {
    const [copied, setCopied] = useState(false);
    const [manual, setManual] = useState(null);

    const share = async (event) => {
        event.preventDefault();
        const { origin } = window.location;
        const url = canChallenge
            ? challengeUrl(origin, result, name.trim())
            : origin;
        const text = shareText(result);
        // Menu de partage natif sur mobile, presse-papiers sur ordinateur.
        const touch = window.matchMedia("(pointer: coarse)").matches;
        try {
            if (navigator.share && touch) {
                await navigator.share({ text, url });
            } else {
                await navigator.clipboard.writeText(`${text}\n${url}`);
                setCopied(true);
            }
        } catch (error) {
            if (error.name !== "AbortError") setManual(`${text}\n${url}`);
        }
    };

    return (
        <form onSubmit={share} className="grid gap-2">
            <div className="flex items-stretch gap-3">
                {canChallenge && (
                    <input
                        value={name}
                        onChange={(e) => saveProgress({ name: e.target.value })}
                        maxLength={16}
                        placeholder="Ton prénom"
                        aria-label="Ton prénom, affiché dans le défi"
                        autoComplete="given-name"
                        className="w-32 min-w-0 rounded-2xl border-[3px] border-ink bg-white px-3 font-bold placeholder:text-ink/60 sm:w-44"
                    />
                )}
                <button type="submit" className="btn flex-1">
                    {canChallenge ? "Défier un ami" : "Partager mon résultat"}
                </button>
            </div>
            <p role="status" className="text-center font-bold empty:hidden">
                {copied && "Copié ! Colle-le dans une conversation."}
            </p>
            {manual && (
                <label className="font-bold">
                    La copie automatique a échoué. Copie ce texte :
                    <textarea
                        readOnly
                        rows={3}
                        value={manual}
                        onFocus={(e) => e.target.select()}
                        className="mt-1 w-full rounded-xl border-2 border-ink p-2 font-medium"
                    />
                </label>
            )}
        </form>
    );
}

const COLORS = ["#ffb722", "#22aee0", "#f7644a", "#fffdf7", "#101830"];

function Confetti() {
    return (
        <div
            className="confetti pointer-events-none absolute inset-0 z-10 overflow-hidden"
            aria-hidden="true"
        >
            {Array.from({ length: 40 }, (_, i) => (
                <span
                    key={i}
                    style={{
                        left: `${(i * 37) % 100}%`,
                        width: 8 + (i % 3) * 5,
                        height: 14 + (i % 4) * 4,
                        background: COLORS[i % COLORS.length],
                        animationDelay: `${((i * 7) % 20) * 45}ms`,
                        rotate: `${(i * 53) % 360}deg`,
                    }}
                />
            ))}
        </div>
    );
}
