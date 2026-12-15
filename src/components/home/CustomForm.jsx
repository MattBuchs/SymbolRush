"use client";

import { useState } from "react";
import { CARD_SIZES, deckLength } from "@/game/deck";

const TIMERS = [
    ["stopwatch", "Chrono"],
    ["timer", "Minuteur"],
    ["none", "Aucun"],
];
const TWISTS = [
    ["spin", "Cartes qui tournent"],
    ["mono", "Noir et blanc"],
];
const MAX_CARDS = 100;

export default function CustomForm({ initial, onSubmit }) {
    const [form, setForm] = useState(initial);
    const maxCount = Math.min(deckLength(form.size) - 1, MAX_CARDS);
    const count = Math.min(form.count, maxCount);
    const update = (patch) =>
        setForm((previous) => ({ ...previous, ...patch }));

    return (
        <form
            className="grid gap-6"
            onSubmit={(e) => {
                e.preventDefault();
                onSubmit({ ...form, count });
            }}
        >
            <fieldset>
                <legend className="mb-2 font-bold">Symboles par carte</legend>
                <div className="grid grid-cols-4 gap-2">
                    {CARD_SIZES.map((size) => (
                        <label key={size} className="choice">
                            <input
                                type="radio"
                                name="size"
                                className="sr-only"
                                checked={form.size === size}
                                onChange={() => update({ size })}
                            />
                            {size}
                        </label>
                    ))}
                </div>
                {form.size > 8 && (
                    <p className="mt-2 text-sm">
                        À cette taille, il faut beaucoup de symboles
                        différents : le jeu pioche au-delà de ton pack.
                    </p>
                )}
            </fieldset>

            <Range
                label="Cartes à trouver"
                value={count}
                min={5}
                max={maxCount}
                onChange={(value) => update({ count: value })}
            />

            <fieldset>
                <legend className="mb-2 font-bold">Temps</legend>
                <div className="grid grid-cols-3 gap-2">
                    {TIMERS.map(([id, name]) => (
                        <label key={id} className="choice">
                            <input
                                type="radio"
                                name="timer"
                                className="sr-only"
                                checked={form.timer === id}
                                onChange={() => update({ timer: id })}
                            />
                            {name}
                        </label>
                    ))}
                </div>
            </fieldset>
            {form.timer === "timer" && (
                <Range
                    label="Durée"
                    unit=" min"
                    value={form.minutes}
                    min={1}
                    max={60}
                    onChange={(minutes) => update({ minutes })}
                />
            )}

            <fieldset>
                <legend className="mb-2 font-bold">
                    Pour corser la partie
                </legend>
                <div className="grid grid-cols-2 gap-2">
                    {TWISTS.map(([key, name]) => (
                        <label key={key} className="choice">
                            <input
                                type="checkbox"
                                className="sr-only"
                                checked={form[key]}
                                onChange={(e) =>
                                    update({ [key]: e.target.checked })
                                }
                            />
                            {name}
                        </label>
                    ))}
                </div>
            </fieldset>

            <button type="submit" className="btn bg-lilac py-3 text-2xl">
                Lancer la partie
            </button>
        </form>
    );
}

function Range({ label, unit = "", value, min, max, onChange }) {
    return (
        <label className="block font-bold">
            <span className="flex justify-between">
                {label}
                <span className="tabular-nums">
                    {value}
                    {unit}
                </span>
            </span>
            <input
                type="range"
                className="mt-2 h-8 w-full accent-ink"
                value={value}
                min={min}
                max={max}
                onChange={(e) => onChange(Number(e.target.value))}
            />
        </label>
    );
}
