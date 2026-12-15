import { dealCards, hasSymbol, commonSymbol } from "./deck.js";
import { symbolsFor } from "./packs.js";
import { RUSH_CARDS_PER_LEVEL, rushLevel } from "./modes.js";
import { createRng, shuffle } from "./rng.js";
import { createStore } from "./store.js";

export const MOVE_MS = 440;
export const RUSH_MAX_MS = 60000;
const RUSH_START_MS = 45000;
const PENALTY_MS = 3000;
const LOCK_MS = 450;
const INTRO_MS = 1300;
const FREEZE_MS = 6000;
const COMBO_PER_JOKER = 8;

// Renvoie une fonction qui donne la manche n : les deux cartes et ses contraintes.
function createRounds(config) {
    if (config.mode !== "rush") {
        const { seed, size, spin, mono, count, pack } = config;
        const cards = dealCards({
            seed,
            size,
            count: count + 1,
            symbols: symbolsFor(pack, size),
        });
        return (i) => ({
            target: cards[i],
            hand: cards[i + 1],
            spin,
            mono,
            level: 1,
            fresh: i === 0,
        });
    }

    let level = 0;
    let cards = [];
    return (i) => {
        const wanted = Math.floor(i / RUSH_CARDS_PER_LEVEL) + 1;
        const step = i % RUSH_CARDS_PER_LEVEL;
        const rules = rushLevel(wanted);
        if (wanted !== level) {
            level = wanted;
            cards = dealCards({
                seed: `${config.seed}:${level}`,
                size: rules.size,
                count: RUSH_CARDS_PER_LEVEL + 1,
                symbols: symbolsFor(config.pack, rules.size),
            });
        }
        return {
            target: cards[step],
            hand: cards[step + 1],
            spin: rules.spin,
            mono: rules.mono,
            level,
            fresh: step === 0,
        };
    };
}

export const comboMultiplier = (combo) =>
    Math.min(4, 1 + Math.floor(combo / 5) * 0.5);

function rate(roundMs, errors) {
    if (errors) return "miss";
    if (roundMs < 2500) return "fast";
    return roundMs < 6000 ? "ok" : "slow";
}

export function createSolo(config) {
    const isRush = config.mode === "rush";
    const limit = isRush ? RUSH_START_MS : (config.limitMs ?? null);
    const roundAt = createRounds(config);

    const store = createStore({
        phase: "playing", // playing -> moving -> playing … -> over
        index: 0,
        round: roundAt(0),
        elapsed: 0,
        left: limit,
        score: 0,
        combo: 0,
        bestCombo: 0,
        errors: 0,
        marks: [],
        jokers: isRush ? { focus: 1, freeze: 1 } : null,
        frozen: 0,
        keep: null, // symboles encore visibles après le joker Loupe
        hit: null,
        wrong: null,
        gain: null,
    });
    const { get, set, emit } = store;

    let roundMs = 0;
    let roundErrors = 0;
    let moveMs = 0;
    let lockMs = 0;
    let introMs = 0;
    let fastest = Infinity;
    let searchMs = 0;
    let completed = false;

    function finish(done) {
        completed = done;
        set({ phase: "over", hit: null });
        emit("over");
    }

    function miss(symbol) {
        const s = get();
        roundErrors++;
        lockMs = LOCK_MS;
        const left = limit === null ? null : Math.max(0, s.left - PENALTY_MS);
        set({
            errors: s.errors + 1,
            combo: 0,
            left,
            elapsed: limit === null ? s.elapsed + PENALTY_MS : s.elapsed,
            wrong: symbol,
            gain: { id: `miss-${s.errors}`, text: "−3 s", bad: true },
        });
        emit("wrong");
        if (left === 0) finish(false);
    }

    function pick(symbol) {
        const s = get();
        if (s.phase !== "playing" || lockMs > 0) return;
        const { target, hand, level } = s.round;
        if (!hasSymbol(target, symbol) || !hasSymbol(hand, symbol)) {
            miss(symbol);
            return;
        }

        const combo = s.combo + 1;
        const speed = Math.max(0, 1 - roundMs / 6000);
        const base = 90 + level * 10 + speed * 100;
        const points = Math.round((base * comboMultiplier(combo)) / 10) * 10;
        const bonus = Math.max(800, 2400 - level * 200);

        let jokers = s.jokers;
        let earned = null;
        if (jokers && combo % COMBO_PER_JOKER === 0) {
            earned = (combo / COMBO_PER_JOKER) % 2 ? "freeze" : "focus";
            jokers = { ...jokers, [earned]: jokers[earned] + 1 };
        }

        fastest = Math.min(fastest, roundMs);
        searchMs += roundMs;
        moveMs = MOVE_MS;
        set({
            phase: "moving",
            hit: symbol,
            wrong: null,
            combo,
            bestCombo: Math.max(s.bestCombo, combo),
            score: s.score + points,
            left: isRush ? Math.min(RUSH_MAX_MS, s.left + bonus) : s.left,
            marks: [...s.marks, rate(roundMs, roundErrors)],
            jokers,
            gain: isRush ? { id: `good-${s.index}`, text: `+${points}` } : null,
        });
        emit("good", { combo });
        if (earned) emit("joker");
    }

    function nextRound() {
        const s = get();
        const index = s.index + 1;
        if (!isRush && index >= config.count) {
            finish(true);
            return;
        }
        roundMs = 0;
        roundErrors = 0;
        const round = roundAt(index);
        set({
            phase: "playing",
            index,
            round,
            hit: null,
            wrong: null,
            keep: null,
        });
        if (round.level > s.round.level) {
            introMs = INTRO_MS;
            emit("level");
        }
    }

    function tick(dt) {
        const s = get();
        if (s.phase === "over") return;
        if (s.phase === "moving") {
            // Le chrono s'arrête pendant l'animation : elle ne coûte rien au joueur.
            moveMs -= dt;
            if (moveMs <= 0) nextRound();
            return;
        }
        const patch = {};
        if (lockMs > 0) {
            lockMs -= dt;
            if (lockMs <= 0) patch.wrong = null;
        }
        if (introMs > 0) {
            // Le temps attend que la bannière du nouveau palier soit passée.
            introMs -= dt;
            set(patch);
            return;
        }
        roundMs += dt;
        patch.elapsed = s.elapsed + dt;
        if (s.frozen > 0) {
            patch.frozen = Math.max(0, s.frozen - dt);
        } else if (s.left !== null) {
            patch.left = Math.max(0, s.left - dt);
            const newSecond =
                Math.ceil(patch.left / 1000) < Math.ceil(s.left / 1000);
            if (patch.left < 10000 && newSecond) emit("tick");
        }
        set(patch);
        if (patch.left === 0) finish(false);
    }

    function joker(kind) {
        const s = get();
        if (s.phase !== "playing" || !s.jokers?.[kind]) return;
        if (kind === "focus" ? s.keep : s.frozen > 0) return;
        const patch = { jokers: { ...s.jokers, [kind]: s.jokers[kind] - 1 } };
        if (kind === "freeze") {
            patch.frozen = FREEZE_MS;
        } else {
            const answer = commonSymbol(s.round.hand, s.round.target);
            const others = s.round.hand.items
                .map((item) => item.symbol)
                .filter((symbol) => symbol !== answer);
            const rng = createRng(`${config.seed}:loupe:${s.index}`);
            patch.keep = [answer, ...shuffle(others, rng).slice(0, 2)];
        }
        set(patch);
        emit("joker");
    }

    function result() {
        const s = get();
        const found = s.marks.length;
        return {
            config,
            completed,
            score: s.score,
            timeMs: Math.round(s.elapsed),
            found,
            errors: s.errors,
            bestCombo: s.bestCombo,
            marks: s.marks,
            level: s.round.level,
            fastestMs: found ? Math.round(fastest) : null,
            averageMs: found ? Math.round(searchMs / found) : null,
        };
    }

    return { ...store, pick, tick, joker, result };
}
