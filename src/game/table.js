import { dealCards, hasSymbol, commonSymbol } from "./deck.js";
import { symbolsFor } from "./packs.js";
import { BOT_LEVELS } from "./modes.js";
import { createStore } from "./store.js";

// Moteur des modes à plusieurs : une carte au centre, une carte par joueur.
// Le premier qui trouve prend la carte du centre, qui devient sa nouvelle main.

export const TABLE_MOVE_MS = 900;
export const DUEL_GOAL = 10;
const LOCK_MS = 1200;
const ARENA_ROUNDS = 20;

const BOTS = [
    { name: "Zig", avatar: "🤖" },
    { name: "Nova", avatar: "👾" },
    { name: "Kiwi", avatar: "🥝" },
];

const gauss = () =>
    Math.sqrt(-2 * Math.log(1 - Math.random())) *
    Math.cos(2 * Math.PI * Math.random());

const botDelay = (mean) =>
    Math.max(1100, mean * Math.exp(gauss() * 0.4 - 0.08));

const replace = (array, i, value) => array.map((v, j) => (j === i ? value : v));

export function createTable(config) {
    const isDuel = config.mode === "duel";
    const botLevel =
        BOT_LEVELS.find((b) => b.id === config.bots) ?? BOT_LEVELS[1];
    const players = isDuel
        ? [{ name: "Joueur 1" }, { name: "Joueur 2" }]
        : [
              { name: "Toi", avatar: "😎" },
              ...BOTS.map((bot) => ({ ...bot, bot: true })),
          ];
    const rounds = isDuel ? DUEL_GOAL * 2 - 1 : ARENA_ROUNDS;
    const cards = dealCards({
        seed: config.seed,
        size: 8,
        symbols: symbolsFor(config.pack, 8),
        count: players.length + rounds,
    });

    const store = createStore({
        phase: "playing",
        index: 0,
        rounds,
        players,
        center: cards[players.length],
        hands: cards.slice(0, players.length),
        scores: players.map(() => 0),
        locked: players.map(() => false),
        wrong: players.map(() => null),
        winner: null,
        hit: null,
    });
    const { get, set, emit } = store;

    const locks = players.map(() => 0);
    let delays = [];
    let roundMs = 0;
    let moveMs = 0;
    let elapsed = 0;
    let errors = 0;
    let combo = 0;
    let bestCombo = 0;
    let fastest = Infinity;
    let searchMs = 0;

    function planBots() {
        delays = players.map((p) =>
            p.bot ? botDelay(botLevel.mean) : Infinity
        );
    }
    planBots();

    function win(player, symbol) {
        const s = get();
        moveMs = TABLE_MOVE_MS;
        if (player === 0) {
            combo++;
            bestCombo = Math.max(bestCombo, combo);
            fastest = Math.min(fastest, roundMs);
            searchMs += roundMs;
        } else {
            combo = 0;
        }
        set({
            phase: "moving",
            winner: player,
            hit: symbol,
            scores: replace(s.scores, player, s.scores[player] + 1),
        });
        emit(player === 0 || isDuel ? "good" : "lost", { combo });
    }

    function pick(player, symbol) {
        const s = get();
        if (s.phase !== "playing" || locks[player] > 0) return;
        if (hasSymbol(s.center, symbol) && hasSymbol(s.hands[player], symbol)) {
            win(player, symbol);
            return;
        }
        locks[player] = LOCK_MS;
        if (player === 0) {
            errors++;
            combo = 0;
        }
        set({
            locked: replace(s.locked, player, true),
            wrong: replace(s.wrong, player, symbol),
        });
        emit("wrong");
    }

    function nextRound() {
        const s = get();
        const over = isDuel
            ? Math.max(...s.scores) >= DUEL_GOAL
            : s.index + 1 >= rounds;
        if (over) {
            set({ phase: "over" });
            emit("over");
            return;
        }
        const index = s.index + 1;
        roundMs = 0;
        locks.fill(0);
        planBots();
        set({
            phase: "playing",
            index,
            hands: replace(s.hands, s.winner, s.center),
            center: cards[players.length + index],
            locked: players.map(() => false),
            wrong: players.map(() => null),
            winner: null,
            hit: null,
        });
    }

    function tick(dt) {
        const s = get();
        if (s.phase === "over") return;
        if (s.phase === "moving") {
            moveMs -= dt;
            if (moveMs <= 0) nextRound();
            return;
        }
        roundMs += dt;
        elapsed += dt;
        locks.forEach((ms, i) => {
            if (ms <= 0) return;
            locks[i] = ms - dt;
            if (locks[i] <= 0) {
                const now = get();
                set({
                    locked: replace(now.locked, i, false),
                    wrong: replace(now.wrong, i, null),
                });
            }
        });
        const first = delays.indexOf(Math.min(...delays));
        if (roundMs >= delays[first]) {
            win(first, commonSymbol(get().hands[first], get().center));
        }
    }

    function result() {
        const { scores } = get();
        const best = Math.max(...scores);
        const leaders = scores.filter((v) => v === best).length;
        return {
            config,
            completed: true,
            players,
            scores,
            won: scores[0] === best && leaders === 1,
            tie: scores[0] === best && leaders > 1,
            winner: scores.indexOf(best),
            found: scores[0],
            errors,
            bestCombo,
            timeMs: Math.round(elapsed),
            fastestMs: scores[0] ? Math.round(fastest) : null,
            averageMs: scores[0] ? Math.round(searchMs / scores[0]) : null,
        };
    }

    return { ...store, pick, tick, result };
}
