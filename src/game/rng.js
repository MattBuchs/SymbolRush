// Hasard reproductible : la même graine donne toujours la même partie.
// C'est ce qui permet le défi du jour et les défis entre amis sans serveur.

export function createRng(seed) {
    let h = 2166136261;
    for (const char of String(seed)) {
        h = Math.imul(h ^ char.codePointAt(0), 16777619);
    }
    let state = h >>> 0;

    return function next() {
        state = (state + 0x6d2b79f5) | 0;
        let t = Math.imul(state ^ (state >>> 15), 1 | state);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

export function shuffle(array, rng = Math.random) {
    const copy = [...array];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

export function randomSeed() {
    return Math.random().toString(36).slice(2, 8).padEnd(6, "0");
}
