"use client";

import { useSyncExternalStore } from "react";
import { EMPTY } from "@/game/progress";

const KEY = "symbolrush:v2";
const listeners = new Set();
let cache = null;

function read() {
    if (cache) return cache;
    cache = EMPTY;
    try {
        const saved = JSON.parse(localStorage.getItem(KEY));
        if (saved && typeof saved === "object") {
            cache = {
                ...EMPTY,
                ...saved,
                custom: { ...EMPTY.custom, ...saved.custom },
            };
        }
    } catch {
        // Stockage bloqué ou illisible : on joue sans sauvegarde.
    }
    return cache;
}

function subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

export const getProgress = read;

export function saveProgress(patch) {
    cache = { ...read(), ...patch };
    try {
        localStorage.setItem(KEY, JSON.stringify(cache));
    } catch {
        // Idem : la partie continue, seule la sauvegarde est perdue.
    }
    listeners.forEach((listener) => listener());
}

export const useProgress = () =>
    useSyncExternalStore(subscribe, read, () => EMPTY);
