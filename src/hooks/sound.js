"use client";

import { getProgress } from "@/hooks/useProgress";

// Sons synthétisés : aucun fichier audio à télécharger.
let context = null;

function tone(frequency, start, length, { type = "triangle", volume = 0.16, to } = {}) {
    const at = context.currentTime + start;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, at);
    if (to) oscillator.frequency.exponentialRampToValueAtTime(to, at + length);
    gain.gain.setValueAtTime(volume, at);
    gain.gain.exponentialRampToValueAtTime(0.001, at + length);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(at);
    oscillator.stop(at + length);
}

const melody = (notes, gap, length) =>
    notes.forEach((note, i) => tone(note, i * gap, length));

const SCALE = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760];

const SOUNDS = {
    // La note monte avec la série de bonnes réponses.
    good: ({ combo = 1 } = {}) => {
        const note = SCALE[Math.min(Math.max(combo, 1), SCALE.length) - 1];
        tone(note, 0, 0.12);
        tone(note * 1.5, 0.07, 0.16);
    },
    wrong: () => tone(190, 0, 0.25, { type: "sawtooth", volume: 0.1, to: 80 }),
    lost: () => tone(440, 0, 0.22, { to: 220 }),
    tick: () => tone(980, 0, 0.05, { type: "square", volume: 0.05 }),
    count: () => tone(520, 0, 0.12),
    go: () => tone(1040, 0, 0.3),
    joker: () => melody([880, 1109, 1319], 0.05, 0.15),
    level: () => melody([523, 659, 784, 1047], 0.08, 0.2),
    over: () => melody([784, 659, 523], 0.12, 0.25),
    win: () => melody([523, 659, 784, 1047, 1319], 0.1, 0.35),
};

export function play(name, data) {
    if (getProgress().muted || !SOUNDS[name]) return;
    try {
        context ??= new AudioContext();
        if (context.state === "suspended") context.resume();
        SOUNDS[name](data);
    } catch {
        // Pas d'audio disponible : le jeu reste muet.
    }
}

export function vibrate(ms) {
    if (!getProgress().muted) navigator.vibrate?.(ms);
}
