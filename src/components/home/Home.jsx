"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import Modal from "@/components/ui/Modal";
import { Help, SoundOff, SoundOn } from "@/components/ui/icons";
import { rivalGoal } from "@/game/challenge";
import { formatNumber, formatTime } from "@/game/format";
import {
    arenaConfig,
    BOT_LEVELS,
    customConfig,
    dailyConfig,
    dailyNumber,
    dayKey,
    duelConfig,
    MODES,
    rushConfig,
    sprintConfig,
} from "@/game/modes";
import { getPack, PACKS } from "@/game/packs";
import { currentStreak, dailyDone, levelFromXp } from "@/game/progress";
import { saveProgress, useProgress } from "@/hooks/useProgress";
import logo from "../../../public/img/symbolrush-rogne.png";
import CustomForm from "./CustomForm";
import Demo from "./Demo";
import Profile from "./Profile";
import Rules from "./Rules";

const plural = (n, word) => `${n} ${word}${n > 1 ? "s" : ""}`;

export default function Home({ challenge, onDismissChallenge, onStart }) {
    const progress = useProgress();
    const [modal, setModal] = useState(null);
    const [today, setToday] = useState(null); // connu seulement côté navigateur

    useEffect(() => setToday(dayKey()), []);

    const level = levelFromXp(progress.xp);
    const pack = getPack(progress.pack);
    const streak = today ? currentStreak(progress, today) : 0;
    const wins = Object.values(progress.arenaWins).reduce((a, b) => a + b, 0);
    const close = () => setModal(null);

    let dailyNote = "Commence une série dès aujourd'hui.";
    if (today && dailyDone(progress, today)) {
        dailyNote = `Fait en ${formatTime(progress.daily.timeMs)}. Reviens demain, ou rejoue pour le plaisir.`;
    } else if (streak > 0) {
        dailyNote = `Joue aujourd'hui pour garder ta série de ${plural(streak, "jour")}.`;
    }

    const rush = (
        <PlayRush
            best={progress.bestRush}
            onClick={() => onStart(rushConfig(pack.id))}
        />
    );

    return (
        <div className="backdrop min-h-dvh">
            <div className="mx-auto max-w-6xl px-4 pb-14 pt-3">
                <nav
                    className="flex items-center justify-end gap-2"
                    aria-label="Profil et réglages"
                >
                    <button
                        type="button"
                        className="btn mr-auto px-3 py-1 text-lg"
                        onClick={() => setModal("profile")}
                    >
                        Niveau {level}
                        {streak > 0 && (
                            <span>
                                <span aria-hidden="true">🔥 {streak}</span>
                                <span className="sr-only">
                                    , série de {plural(streak, "jour")}
                                </span>
                            </span>
                        )}
                    </button>
                    <button
                        type="button"
                        className="btn btn-icon"
                        onClick={() => setModal("rules")}
                        aria-label="Règles du jeu"
                    >
                        <Help />
                    </button>
                    <button
                        type="button"
                        className="btn btn-icon"
                        onClick={() => saveProgress({ muted: !progress.muted })}
                        aria-label="Son"
                        aria-pressed={!progress.muted}
                    >
                        {progress.muted ? <SoundOff /> : <SoundOn />}
                    </button>
                </nav>

                <main>
                    {challenge && (
                        <section className="panel mt-5 flex flex-wrap items-center gap-4 bg-gold p-5">
                            <div className="min-w-56 flex-1">
                                <h2 className="display text-3xl">
                                    {challenge.rival.name} te défie !
                                </h2>
                                <p className="mt-1 font-bold">
                                    {MODES[challenge.mode].name} :{" "}
                                    {rivalGoal(challenge)} à battre, avec
                                    exactement les mêmes cartes.
                                </p>
                            </div>
                            <button
                                type="button"
                                className="btn bg-coral"
                                onClick={() => onStart(challenge)}
                            >
                                Relever le défi
                            </button>
                            <button
                                type="button"
                                className="btn"
                                onClick={onDismissChallenge}
                            >
                                Plus tard
                            </button>
                        </section>
                    )}

                    <div className="mt-5 grid items-center gap-7 lg:mt-8 lg:grid-cols-2">
                        <div className="text-center lg:text-left">
                            <h1>
                                <Image
                                    src={logo}
                                    alt="SymbolRush"
                                    priority
                                    sizes="(min-width: 1024px) 480px, 300px"
                                    className="mx-auto w-[min(70vw,19rem)] lg:mx-0 lg:w-[30rem]"
                                />
                            </h1>
                            <p className="display mt-6 hidden text-4xl lg:block">
                                Deux cartes, un symbole en commun.
                                <br />
                                Trouve-le avant tout le monde.
                            </p>
                            <div className="mt-8 hidden lg:block">{rush}</div>
                        </div>
                        <Demo />
                        <div className="lg:hidden">{rush}</div>
                    </div>

                    <h2 className="display mb-4 mt-14 text-4xl">
                        Choisis ta partie
                    </h2>
                    <div className="grid gap-5 md:grid-cols-6">
                        <ModeTile
                            mode="daily"
                            className="bg-gold md:col-span-4"
                            title={
                                today && `Défi du jour n° ${dailyNumber(today)}`
                            }
                            note={dailyNote}
                            onClick={() => onStart(dailyConfig())}
                        />
                        <ModeTile
                            mode="sprint"
                            className="md:col-span-2"
                            note={
                                progress.bestSprint !== null &&
                                `Record : ${formatTime(progress.bestSprint)}`
                            }
                            onClick={() => onStart(sprintConfig(pack.id))}
                        />
                        <ModeTile
                            mode="arena"
                            className="bg-mint md:col-span-2"
                            note={wins > 0 && plural(wins, "victoire")}
                            onClick={() => setModal("arena")}
                        />
                        <ModeTile
                            mode="duel"
                            className="bg-coral md:col-span-2"
                            onClick={() => setModal("duel")}
                        />
                        <ModeTile
                            mode="custom"
                            className="bg-lilac md:col-span-2"
                            onClick={() => setModal("custom")}
                        />
                    </div>

                    <Packs current={pack.id} level={level} />
                </main>
            </div>

            {modal === "rules" && (
                <Modal title="Comment jouer" onClose={close}>
                    <Rules />
                </Modal>
            )}
            {modal === "profile" && (
                <Modal title="Ton profil" onClose={close}>
                    <Profile progress={progress} streak={streak} />
                </Modal>
            )}
            {modal === "custom" && (
                <Modal title={MODES.custom.name} onClose={close}>
                    <CustomForm
                        initial={progress.custom}
                        onSubmit={(custom) => {
                            saveProgress({ custom });
                            onStart(customConfig(pack.id, custom));
                        }}
                    />
                </Modal>
            )}
            {modal === "arena" && (
                <Modal title="Quels robots ?" onClose={close}>
                    <p className="mb-5">
                        Tu as ta carte, chaque robot a la sienne. Le premier à
                        trouver le symbole commun avec la carte du centre la
                        gagne.
                    </p>
                    <div className="grid gap-4">
                        {BOT_LEVELS.map(({ id, name }) => (
                            <button
                                key={id}
                                type="button"
                                className="btn justify-between bg-mint text-2xl"
                                onClick={() => onStart(arenaConfig(pack.id, id))}
                            >
                                {name}
                                <span className="font-body text-base font-bold not-italic">
                                    {progress.arenaWins[id]
                                        ? `Battus ${progress.arenaWins[id]} fois`
                                        : "Jamais battus"}
                                </span>
                            </button>
                        ))}
                    </div>
                </Modal>
            )}
            {modal === "duel" && (
                <Modal title="Duel à deux" onClose={close}>
                    <div className="mb-6 grid gap-3">
                        <p>
                            Posez le téléphone ou la tablette à plat entre vous,
                            un joueur de chaque côté. La carte du milieu est pour
                            le plus rapide.
                        </p>
                        <p>
                            Touchez le symbole commun{" "}
                            <strong>sur votre propre carte</strong>. Une erreur
                            vous bloque un instant.
                            Prévoyez un écran tactile.
                        </p>
                    </div>
                    <button
                        type="button"
                        className="btn w-full bg-coral text-2xl"
                        onClick={() => onStart(duelConfig(pack.id))}
                    >
                        Commencer le duel
                    </button>
                </Modal>
            )}
        </div>
    );
}

function PlayRush({ best, onClick }) {
    return (
        <div className="flex flex-col items-center gap-3 lg:flex-row lg:gap-5">
            <button
                type="button"
                className="btn w-full max-w-sm whitespace-nowrap bg-coral px-8 py-4 text-4xl lg:w-auto"
                onClick={onClick}
            >
                Jouer au Rush
            </button>
            <p className="font-bold">
                {best
                    ? `Ton record : ${formatNumber(best)} pts`
                    : "45 secondes au départ. À toi d'en gagner."}
            </p>
        </div>
    );
}

function ModeTile({ mode, title, note, className = "", onClick }) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={`panel flex flex-col items-start p-5 text-left transition-transform hover:-translate-y-1 active:translate-y-1 ${className}`}
        >
            <span className="display text-3xl">{title || MODES[mode].name}</span>
            <span className="mt-2">{MODES[mode].pitch}</span>
            {note && <span className="mt-auto pt-3 font-bold">{note}</span>}
        </button>
    );
}

function Packs({ current, level }) {
    const status = (pack) => {
        if (pack.level > level) return `Au niveau ${pack.level}`;
        return pack.id === current ? "Sélectionné" : "Disponible";
    };
    return (
        <fieldset className="mt-14">
            <legend className="display text-4xl">Tes symboles</legend>
            <p className="mb-4 mt-2">
                Chaque partie te fait monter de niveau et débloque de nouveaux
                packs.
            </p>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
                {PACKS.map((pack) => {
                    const locked = pack.level > level;
                    return (
                        <label
                            key={pack.id}
                            className={`relative flex flex-col items-center gap-2 rounded-3xl border-[3px] border-ink p-4 text-center has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-4 ${
                                locked
                                    ? "cursor-not-allowed border-dashed bg-paper/40"
                                    : "cursor-pointer bg-paper shadow-[0_6px_0_#101830] has-[:checked]:bg-gold"
                            }`}
                        >
                            <input
                                type="radio"
                                name="pack"
                                value={pack.id}
                                className="sr-only"
                                checked={pack.id === current}
                                disabled={locked}
                                onChange={() => saveProgress({ pack: pack.id })}
                            />
                            <span
                                className={`text-5xl ${locked ? "opacity-40 grayscale" : ""}`}
                                aria-hidden="true"
                            >
                                {pack.cover}
                            </span>
                            <span className="display text-2xl">{pack.name}</span>
                            <span className="text-sm font-bold">
                                {status(pack)}
                            </span>
                        </label>
                    );
                })}
            </div>
        </fieldset>
    );
}
