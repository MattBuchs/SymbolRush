"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { play, vibrate } from "@/hooks/sound";
import { useGameLoop } from "@/hooks/useGameLoop";

// Tout ce que partagent les écrans de jeu : moteur, décompte, pause, sons, fin.
export function useMatch(createEngine, onFinish) {
    const [engine] = useState(createEngine);
    const state = useSyncExternalStore(
        engine.subscribe,
        engine.get,
        engine.get
    );
    const [started, setStarted] = useState(false);
    const [paused, setPaused] = useState(false);
    const finishRef = useRef(onFinish);

    useEffect(() => {
        finishRef.current = onFinish;
    });

    useGameLoop(engine, started && !paused);

    useEffect(() => {
        let timer;
        const unsubscribe = engine.onEvent((type, data) => {
            play(type, data);
            if (type === "wrong") vibrate(60);
            if (type === "good") vibrate(15);
            if (type === "over") {
                timer = setTimeout(
                    () => finishRef.current(engine.result()),
                    800
                );
            }
        });
        return () => {
            unsubscribe();
            clearTimeout(timer);
        };
    }, [engine]);

    const over = state.phase === "over";
    useEffect(() => {
        if (!started || over) return;
        const onHide = () => document.hidden && setPaused(true);
        const onKey = (event) => {
            // Boîte déjà ouverte : elle gère elle-même la touche Échap.
            if (event.key !== "Escape" || document.querySelector("dialog[open]"))
                return;
            event.preventDefault();
            setPaused(true);
        };
        document.addEventListener("visibilitychange", onHide);
        window.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("visibilitychange", onHide);
            window.removeEventListener("keydown", onKey);
        };
    }, [started, over]);

    return {
        engine,
        state,
        started,
        start: () => setStarted(true),
        paused: paused && !over,
        pause: () => setPaused(true),
        resume: () => setPaused(false),
        hidden: !started || paused,
    };
}
