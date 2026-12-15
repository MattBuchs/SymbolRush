import { createRng, shuffle } from "./rng.js";

// La construction (plan projectif) ne garantit « exactement un symbole commun »
// que si (symboles par carte - 1) est un nombre premier.
export const CARD_SIZES = [3, 4, 6, 8, 12, 14, 18, 20];

export const deckLength = (size) => size * (size - 1) + 1;

export function buildDeck(size, symbols) {
    if (!CARD_SIZES.includes(size)) {
        throw new Error(`Taille de carte non prise en charge : ${size}`);
    }
    const n = size - 1;
    const total = deckLength(size);
    if (new Set(symbols).size < total) {
        throw new Error(`Il faut ${total} symboles différents`);
    }

    const cards = [];
    for (let i = 0; i <= n; i++) {
        const card = [symbols[0]];
        for (let j = 0; j < n; j++) card.push(symbols[1 + i * n + j]);
        cards.push(card);
    }
    for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
            const card = [symbols[1 + i]];
            for (let k = 0; k < n; k++) {
                card.push(symbols[n + 1 + k * n + ((j + k * i) % n)]);
            }
            cards.push(card);
        }
    }
    return cards;
}

// Répartit des disques de tailles variées dans la carte ronde (rayon 1) :
// on les écarte petit à petit, puis on réduit l'ensemble si ça dépasse encore.
export function layoutSymbols(count, rng) {
    const fill = count <= 4 ? 0.56 : 0.64;
    const weights = Array.from({ length: count }, () => 0.72 + rng() * 0.75);
    const norm = Math.sqrt(fill / weights.reduce((s, w) => s + w * w, 0));
    const items = weights.map((w, i) => {
        const angle = (i / count) * Math.PI * 2 + rng();
        const dist = 0.25 + rng() * 0.45;
        return {
            x: Math.cos(angle) * dist,
            y: Math.sin(angle) * dist,
            r: w * norm,
        };
    });

    const EDGE = 0.95;
    for (let step = 0; step < 220; step++) {
        for (let a = 0; a < count; a++) {
            for (let b = a + 1; b < count; b++) {
                const dx = items[b].x - items[a].x;
                const dy = items[b].y - items[a].y;
                const dist = Math.hypot(dx, dy) || 0.001;
                const overlap = items[a].r + items[b].r - dist;
                if (overlap > 0) {
                    const push = overlap / dist / 2;
                    items[a].x -= dx * push;
                    items[a].y -= dy * push;
                    items[b].x += dx * push;
                    items[b].y += dy * push;
                }
            }
        }
        for (const item of items) {
            const dist = Math.hypot(item.x, item.y);
            const limit = EDGE - item.r;
            if (dist > limit) {
                item.x *= limit / dist;
                item.y *= limit / dist;
            }
        }
    }

    let scale = 1;
    for (let a = 0; a < count; a++) {
        for (let b = a + 1; b < count; b++) {
            const dist = Math.hypot(
                items[b].x - items[a].x,
                items[b].y - items[a].y
            );
            scale = Math.min(scale, dist / (items[a].r + items[b].r));
        }
    }
    // Arrondi : rendu identique sur le serveur et tous les navigateurs.
    const round = (v) => Math.round(v * 1000) / 1000;
    return items.map(({ x, y, r }) => ({
        x: round(x),
        y: round(y),
        r: round(r * scale),
    }));
}

export function dealCards({ seed, size, symbols, count }) {
    const rng = createRng(seed);
    const picked = shuffle(symbols, rng).slice(0, deckLength(size));
    const deck = shuffle(buildDeck(size, picked), rng).slice(0, count);

    return deck.map((card, index) => {
        const layout = layoutSymbols(card.length, rng);
        return {
            id: `${seed}-${index}`,
            items: shuffle(card, rng).map((symbol, i) => ({
                symbol,
                ...layout[i],
                tilt: Math.round(rng() * 360),
            })),
        };
    });
}

export const hasSymbol = (card, symbol) =>
    card.items.some((item) => item.symbol === symbol);

export const commonSymbol = (a, b) =>
    a.items.find((item) => hasSymbol(b, item.symbol))?.symbol;
