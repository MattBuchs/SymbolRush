import { dayKey, isNextDay } from "./modes.js";
import { PACKS } from "./packs.js";
import { beatsRival } from "./challenge.js";

export const EMPTY = {
    name: "",
    muted: false,
    pack: "mix",
    xp: 0,
    games: 0,
    found: 0,
    bestCombo: 0,
    fastestMs: null,
    bestRush: 0,
    bestSprint: null,
    arenaWins: {},
    duels: 0,
    daily: null, // dernier défi du jour officiel : { day, timeMs, errors, marks }
    streak: 0,
    bestStreak: 0,
    badges: [],
    custom: {
        size: 8,
        count: 30,
        timer: "stopwatch",
        minutes: 1,
        spin: false,
        mono: false,
    },
};

// XP totale nécessaire pour atteindre un niveau.
export const xpForLevel = (level) => 25 * (level - 1) * (level + 2);

export function levelFromXp(xp) {
    let level = 1;
    while (xp >= xpForLevel(level + 1)) level++;
    return level;
}

// p : progression après la partie, r : résultat de la partie.
export const BADGES = [
    { id: "debut", icon: "🐣", name: "Premier pas", goal: "Terminer une partie", test: (p) => p.games >= 1 },
    { id: "combo10", icon: "🔥", name: "Ça chauffe", goal: "Enchaîner 10 bonnes réponses", test: (p) => p.bestCombo >= 10 },
    { id: "combo25", icon: "🌋", name: "En éruption", goal: "Enchaîner 25 bonnes réponses", test: (p) => p.bestCombo >= 25 },
    { id: "eclair", icon: "⚡", name: "Œil de lynx", goal: "Trouver un symbole en moins d'une seconde", test: (p) => p.fastestMs !== null && p.fastestMs < 1000 },
    { id: "rush5", icon: "🚀", name: "Décollage", goal: "Marquer 5 000 points au Rush", test: (p) => p.bestRush >= 5000 },
    { id: "rush15", icon: "🛸", name: "En orbite", goal: "Marquer 15 000 points au Rush", test: (p) => p.bestRush >= 15000 },
    { id: "chaos", icon: "🌪️", name: "Maître du chaos", goal: "Atteindre le palier 8 au Rush", test: (p, r) => r.config.mode === "rush" && r.level >= 8 },
    { id: "sprint60", icon: "👟", name: "Sprinteur", goal: "Finir un Sprint en moins d'une minute", test: (p) => p.bestSprint !== null && p.bestSprint < 60000 },
    { id: "parfait", icon: "💎", name: "Sans faute", goal: "Finir un Sprint sans erreur", test: (p, r) => r.config.mode === "sprint" && r.completed && r.errors === 0 },
    { id: "arene", icon: "🏆", name: "Tombeur de robots", goal: "Gagner une partie dans l'Arène", test: (p) => Object.values(p.arenaWins).some(Boolean) },
    { id: "foudre", icon: "👑", name: "Plus vite que la machine", goal: "Battre les robots foudroyants", test: (p) => Boolean(p.arenaWins.difficile) },
    { id: "duel", icon: "🤝", name: "Face à face", goal: "Jouer un Duel", test: (p) => p.duels >= 1 },
    { id: "rival", icon: "🥊", name: "Défi relevé", goal: "Battre le score d'un ami", test: (p, r) => beatsRival(r) === true },
    { id: "serie3", icon: "📅", name: "Fidèle au poste", goal: "Jouer 3 défis du jour d'affilée", test: (p) => p.bestStreak >= 3 },
    { id: "serie7", icon: "🗓️", name: "Semaine parfaite", goal: "Jouer 7 défis du jour d'affilée", test: (p) => p.bestStreak >= 7 },
    { id: "mille", icon: "🧠", name: "Mille symboles", goal: "Trouver 1 000 symboles", test: (p) => p.found >= 1000 },
];

export const dailyDone = (progress, day = dayKey()) =>
    progress.daily?.day === day;

// La série reste affichée tant qu'elle peut encore être prolongée aujourd'hui.
export const currentStreak = (progress, day = dayKey()) =>
    dailyDone(progress, day) || isNextDay(progress.daily?.day, day)
        ? progress.streak
        : 0;

// Fonction pure : renvoie la nouvelle progression et ce qu'il faut fêter.
export function applyResult(progress, result) {
    const { mode, bots, day } = result.config;
    const p = { ...progress, games: progress.games + 1 };
    let record = false;
    let official = false;
    let xp = result.found * 5 + result.bestCombo * 2;

    if (mode === "duel") {
        // Deux joueurs sur un appareil : on ne mélange pas leurs stats au profil.
        p.duels++;
        xp = 40;
    } else {
        p.found += result.found;
        p.bestCombo = Math.max(p.bestCombo, result.bestCombo);
        if (result.fastestMs !== null) {
            p.fastestMs = Math.min(p.fastestMs ?? Infinity, result.fastestMs);
        }
    }
    if (mode === "rush" && result.score > p.bestRush) {
        record = true;
        p.bestRush = result.score;
    }
    if (
        mode === "sprint" &&
        result.completed &&
        result.timeMs < (p.bestSprint ?? Infinity)
    ) {
        record = true;
        p.bestSprint = result.timeMs;
    }
    if (mode === "arena" && result.won) {
        p.arenaWins = { ...p.arenaWins, [bots]: (p.arenaWins[bots] ?? 0) + 1 };
        xp += 50;
    }
    if (mode === "daily" && result.completed && !dailyDone(p, day)) {
        official = true;
        p.streak = isNextDay(p.daily?.day, day) ? p.streak + 1 : 1;
        p.bestStreak = Math.max(p.bestStreak, p.streak);
        p.daily = {
            day,
            timeMs: result.timeMs,
            errors: result.errors,
            marks: result.marks,
        };
        xp += 60 + Math.min(p.streak, 7) * 10;
    }

    const levelBefore = levelFromXp(p.xp);
    p.xp += xp;
    const level = levelFromXp(p.xp);
    const badges = BADGES.filter(
        (badge) => !p.badges.includes(badge.id) && badge.test(p, result)
    );
    p.badges = [...p.badges, ...badges.map((badge) => badge.id)];

    return {
        progress: p,
        rewards: {
            xp,
            record,
            official,
            badges,
            levelUp: level > levelBefore ? level : null,
            packs: PACKS.filter(
                (pack) => pack.level > levelBefore && pack.level <= level
            ),
        },
    };
}
