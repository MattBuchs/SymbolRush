import test from "node:test";
import assert from "node:assert/strict";
import { CARD_SIZES, buildDeck, dealCards, commonSymbol, deckLength } from "../src/game/deck.js";
import { PACKS } from "../src/game/packs.js";
import { ALL_EMOJIS } from "../src/game/emojis.js";
import { createSolo } from "../src/game/solo.js";
import { createTable } from "../src/game/table.js";
import { rushConfig, sprintConfig, arenaConfig, duelConfig, dailyConfig } from "../src/game/modes.js";
import { challengeUrl, parseChallenge, beatsRival, shareText } from "../src/game/challenge.js";
import { EMPTY, applyResult, levelFromXp, xpForLevel, currentStreak } from "../src/game/progress.js";
import { formatTime } from "../src/game/format.js";

test("deux cartes d'un paquet ont toujours exactement un symbole commun", () => {
    for (const size of CARD_SIZES) {
        const deck = buildDeck(size, ALL_EMOJIS);
        assert.equal(deck.length, deckLength(size));
        for (let a = 0; a < deck.length; a++) {
            const symbols = new Set(deck[a]);
            assert.equal(symbols.size, size);
            for (let b = a + 1; b < deck.length; b++) {
                assert.equal(deck[b].filter((s) => symbols.has(s)).length, 1);
            }
        }
    }
});

test("chaque pack suffit pour un paquet complet", () => {
    for (const pack of PACKS) {
        assert.equal(new Set(pack.symbols).size, pack.symbols.length, `doublon : ${pack.id}`);
        assert.ok(pack.symbols.length >= 57, pack.id);
    }
});

test("les symboles restent dans la carte, sans se chevaucher", () => {
    for (const size of CARD_SIZES) {
        const cards = dealCards({ seed: "x", size, symbols: ALL_EMOJIS, count: 7 });
        for (const { items } of cards) {
            for (const [i, a] of items.entries()) {
                assert.ok(Math.hypot(a.x, a.y) + a.r < 0.97);
                assert.ok(a.r > 0.08, `trop petit : ${size} / ${a.r}`);
                for (const b of items.slice(i + 1)) {
                    assert.ok(Math.hypot(a.x - b.x, a.y - b.y) >= a.r + b.r - 0.01);
                }
            }
        }
    }
});

const answer = ({ round }) => commonSymbol(round.hand, round.target);
const wrongPick = (s) =>
    s.round.hand.items.find((item) => item.symbol !== answer(s)).symbol;

test("sprint : 20 bonnes réponses terminent la partie, une erreur ajoute 3 s", () => {
    const game = createSolo(sprintConfig("mix", "abc"));
    let over = 0;
    game.onEvent((type) => type === "over" && over++);
    game.tick(100);
    game.pick(wrongPick(game.get()));
    assert.equal(game.get().elapsed, 3100);
    game.tick(500);
    for (let i = 0; i < 20; i++) {
        game.tick(100);
        const symbol = answer(game.get());
        game.pick(symbol);
        game.pick(symbol); // double clic : ignoré
        game.tick(500);
    }
    const r = game.result();
    assert.equal(over, 1);
    assert.deepEqual([r.completed, r.found, r.errors, r.bestCombo], [true, 20, 1, 20]);
    assert.equal(r.timeMs, 3600 + 2000);
    assert.equal(r.marks[0], "miss");
});

test("une erreur sur la dernière carte ne termine pas la partie", () => {
    const game = createSolo({ ...sprintConfig("mix", "abc"), count: 1 });
    game.pick(wrongPick(game.get()));
    assert.equal(game.get().phase, "playing");
});

test("rush : mêmes cartes pour la même graine, paliers et fin au temps", () => {
    const play = () => {
        const game = createSolo(rushConfig("mix", "graine"));
        const seen = [];
        for (let i = 0; i < 60; i++) {
            seen.push(answer(game.get()));
            game.tick(200);
            game.pick(answer(game.get()));
            game.tick(500);
        }
        return { game, seen };
    };
    const a = play();
    assert.deepEqual(a.seen, play().seen);
    assert.equal(a.game.get().round.level, 11);
    assert.ok(a.game.get().left <= 60000);
    for (let i = 0; i < 700; i++) a.game.tick(100);
    assert.equal(a.game.get().phase, "over");
});

test("jokers : la loupe garde la réponse, le gel arrête le temps", () => {
    const game = createSolo(rushConfig("mix", "j"));
    game.joker("focus");
    assert.ok(game.get().keep.includes(answer(game.get())));
    assert.equal(game.get().keep.length, 3);
    game.joker("freeze");
    const { left } = game.get();
    game.tick(1000);
    assert.equal(game.get().left, left);
    assert.deepEqual(game.get().jokers, { focus: 0, freeze: 0 });
});

test("rush : le temps attend pendant la bannière de palier", () => {
    const game = createSolo(rushConfig("mix", "p"));
    for (let i = 0; i < 6; i++) {
        game.pick(answer(game.get()));
        game.tick(500);
    }
    const { left, round } = game.get();
    assert.equal(round.level, 2);
    game.tick(1000);
    assert.equal(game.get().left, left);
    game.tick(400);
    game.tick(100);
    assert.equal(game.get().left, left - 100);
});

test("arène et duel vont au bout", () => {
    const arena = createTable(arenaConfig("mix", "difficile"));
    for (let i = 0; i < 20000 && arena.get().phase !== "over"; i++) arena.tick(100);
    assert.equal(arena.get().scores.reduce((a, b) => a + b), 20);
    assert.equal(arena.result().won, false);

    const duel = createTable(duelConfig("mix"));
    while (duel.get().phase !== "over") {
        const s = duel.get();
        const player = s.index % 3 ? 1 : 0;
        duel.pick(player, commonSymbol(s.hands[player], s.center));
        duel.tick(1000);
    }
    assert.equal(duel.result().winner, 1);
    assert.equal(Math.max(...duel.get().scores), 10);
});

test("défi par lien : aller-retour et liens invalides", () => {
    const result = { config: rushConfig("animaux", "k3j2"), score: 12400 };
    const url = new URL(challengeUrl("https://x.fr", result, "Léa & ~Tom"));
    const config = parseChallenge(url.search);
    assert.deepEqual([config.mode, config.pack, config.seed], ["rush", "animaux", "k3j2"]);
    assert.deepEqual(config.rival, { name: "Léa &  Tom", value: 12400 });
    assert.equal(beatsRival({ config, score: 12401 }), true);
    assert.equal(beatsRival({ config, score: 12400 }), false);
    const invalid = [
        "",
        "?defi=",
        "?defi=rush~nope~a~1",
        "?defi=rush~mix~a~x",
        "?defi=rush~mix~<b>~1",
    ];
    for (const search of invalid) assert.equal(parseChallenge(search), null);
});

test("progression : série quotidienne, essai unique, niveaux", () => {
    const daily = (day, timeMs) => ({
        config: dailyConfig(day),
        completed: true,
        found: 20,
        bestCombo: 20,
        errors: 0,
        timeMs,
        fastestMs: 900,
        marks: Array(20).fill("fast"),
        level: 1,
    });
    let { progress, rewards } = applyResult(EMPTY, daily("2026-12-31", 50000));
    assert.ok(rewards.official);
    ({ progress, rewards } = applyResult(progress, daily("2026-12-31", 10000)));
    assert.equal(rewards.official, false);
    assert.equal(progress.daily.timeMs, 50000);
    ({ progress } = applyResult(progress, daily("2027-01-01", 40000)));
    assert.equal(progress.streak, 2);
    assert.equal(currentStreak(progress, "2027-01-02"), 2);
    assert.equal(currentStreak(progress, "2027-01-03"), 0);
    ({ progress } = applyResult(progress, daily("2027-01-05", 40000)));
    assert.equal(progress.streak, 1);
    assert.equal(levelFromXp(xpForLevel(4)), 4);
    assert.equal(levelFromXp(xpForLevel(4) - 1), 3);
    assert.match(shareText(daily("2026-12-15", 48200)), /n° 1 : 48,2 s/);
});

test("format du temps", () => {
    assert.equal(formatTime(48230), "48,2 s");
    assert.equal(formatTime(65040), "1:05,0");
});
