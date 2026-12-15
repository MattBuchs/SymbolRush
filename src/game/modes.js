import { createRng, randomSeed } from "./rng.js";
import { PACKS } from "./packs.js";

export const MODES = {
    rush: {
        name: "Rush",
        pitch: "Chaque bonne réponse rend du temps. Tiens le plus longtemps possible.",
    },
    daily: {
        name: "Défi du jour",
        pitch: "20 cartes, les mêmes pour tout le monde. Un seul essai compte.",
    },
    sprint: {
        name: "Sprint",
        pitch: "20 cartes à vider le plus vite possible. Une erreur coûte 3 secondes.",
    },
    arena: {
        name: "Arène",
        pitch: "Trois robots, 20 cartes au centre. Sois le plus rapide à les rafler.",
    },
    duel: {
        name: "Duel",
        pitch: "À deux sur le même écran. Le premier à 10 cartes gagne.",
    },
    custom: {
        name: "Partie libre",
        pitch: "Taille des cartes, temps, rotation, noir et blanc : tu règles tout.",
    },
};

// `mean` : temps moyen (en ms) que met un robot pour trouver.
export const BOT_LEVELS = [
    { id: "facile", name: "Tranquille", mean: 9500 },
    { id: "normal", name: "Vif", mean: 6200 },
    { id: "difficile", name: "Foudroyant", mean: 4200 },
];

// Paliers du mode Rush : 6 cartes par palier, puis une nouvelle contrainte.
const RUSH_LEVELS = [
    { size: 6, spin: false, mono: false, label: "Échauffement" },
    { size: 8, spin: false, mono: false, label: "8 symboles" },
    { size: 8, spin: true, mono: false, label: "Ça tourne !" },
    { size: 8, spin: false, mono: true, label: "Noir et blanc" },
    { size: 12, spin: false, mono: false, label: "12 symboles" },
    { size: 8, spin: true, mono: true, label: "Tourne en noir et blanc" },
    { size: 12, spin: true, mono: false, label: "12 symboles qui tournent" },
    { size: 12, spin: true, mono: true, label: "Le grand chaos" },
];
export const RUSH_CARDS_PER_LEVEL = 6;
export const rushLevel = (level) =>
    RUSH_LEVELS[Math.min(level, RUSH_LEVELS.length) - 1];

export function dayKey(date = new Date()) {
    const pad = (n) => String(n).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

const dayIndex = (key) => Math.round(Date.parse(`${key}T00:00:00Z`) / 86400000);

export const dailyNumber = (key) => dayIndex(key) - dayIndex("2026-12-14");
export const isNextDay = (previous, key) =>
    Boolean(previous) && dayIndex(key) - dayIndex(previous) === 1;

export function dailyConfig(key = dayKey()) {
    const rng = createRng(`regles-${key}`);
    const twist = rng();
    return {
        mode: "daily",
        day: key,
        seed: `jour-${key}`,
        pack: PACKS[Math.floor(rng() * PACKS.length)].id,
        count: 20,
        size: 8,
        spin: twist > 0.8,
        mono: twist < 0.15,
    };
}

export const rushConfig = (pack, seed = randomSeed()) => ({
    mode: "rush",
    pack,
    seed,
});

export const sprintConfig = (pack, seed = randomSeed()) => ({
    mode: "sprint",
    pack,
    seed,
    count: 20,
    size: 8,
    spin: false,
    mono: false,
});

export const arenaConfig = (pack, bots) => ({
    mode: "arena",
    pack,
    seed: randomSeed(),
    bots,
});

export const duelConfig = (pack) => ({
    mode: "duel",
    pack,
    seed: randomSeed(),
});

export const customConfig = (pack, { size, count, timer, minutes, spin, mono }) => ({
    mode: "custom",
    pack,
    seed: randomSeed(),
    size,
    count,
    spin,
    mono,
    zen: timer === "none",
    limitMs: timer === "timer" ? minutes * 60000 : null,
});

// Nouvelles cartes à chaque partie, sauf si elles sont imposées (défi).
export const replayConfig = (config) =>
    config.rival || config.mode === "daily"
        ? config
        : { ...config, seed: randomSeed() };
