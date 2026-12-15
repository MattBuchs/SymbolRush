import { PACKS, getPack } from "./packs.js";
import { dailyNumber, rushConfig, sprintConfig } from "./modes.js";
import { formatNumber, formatTime } from "./format.js";

// Un défi tient entièrement dans l'URL : pas besoin de serveur.
// ?defi=mode~pack~graine~valeur~prénom

export function challengeUrl(origin, result, name) {
    const { mode, pack, seed } = result.config;
    const value = mode === "rush" ? result.score : result.timeMs;
    const clean = (name || "Un ami").replaceAll("~", " ").slice(0, 16);
    const query = new URLSearchParams({
        defi: [mode, pack, seed, value, clean].join("~"),
    });
    return `${origin}/?${query}`;
}

export function parseChallenge(search) {
    const raw = new URLSearchParams(search).get("defi");
    if (!raw) return null;
    const [mode, pack, seed, rawValue, name = ""] = raw.split("~");
    const value = Number(rawValue);
    if (!["rush", "sprint"].includes(mode)) return null;
    if (!PACKS.some((p) => p.id === pack)) return null;
    if (!/^[a-z0-9]{1,12}$/.test(seed ?? "")) return null;
    if (!Number.isFinite(value) || value < 0 || value > 1e8) return null;

    const config =
        mode === "rush" ? rushConfig(pack, seed) : sprintConfig(pack, seed);
    return {
        ...config,
        rival: { name: name.trim().slice(0, 16) || "Un ami", value },
    };
}

export function beatsRival(result) {
    const { rival, mode } = result.config;
    if (!rival) return null;
    return mode === "rush"
        ? result.score > rival.value
        : result.completed && result.timeMs < rival.value;
}

export const rivalGoal = ({ mode, rival }) =>
    mode === "rush" ? `${formatNumber(rival.value)} pts` : formatTime(rival.value);

const SQUARES = { fast: "🟩", ok: "🟨", slow: "🟧", miss: "🟥" };

export const squares = (marks) => marks.map((mark) => SQUARES[mark]);

export function shareText({ config, marks, timeMs, score }) {
    if (config.mode === "daily") {
        const grid = squares(marks);
        return [
            `SymbolRush, défi n° ${dailyNumber(config.day)} : ${formatTime(timeMs)}`,
            grid.slice(0, 10).join(""),
            grid.slice(10).join(""),
        ].join("\n");
    }
    return config.mode === "rush"
        ? `J'ai marqué ${formatNumber(score)} points au Rush (${getPack(config.pack).name}). Mêmes cartes pour toi : tu fais mieux ?`
        : `J'ai vidé 20 cartes en ${formatTime(timeMs)}. Mêmes cartes pour toi : tu fais mieux ?`;
}
