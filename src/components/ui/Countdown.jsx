"use client";

import { useEffect, useState } from "react";
import { play } from "@/hooks/sound";

export default function Countdown({ onDone }) {
    const [count, setCount] = useState(3);

    useEffect(() => {
        if (count === 0) {
            play("go");
            onDone();
            return;
        }
        play("count");
        const timer = setTimeout(() => setCount(count - 1), 700);
        return () => clearTimeout(timer);
        // onDone n'est appelé qu'une fois, à zéro.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [count]);

    return (
        <div
            className="pointer-events-none fixed inset-0 z-30 grid place-items-center"
            role="status"
        >
            <span
                key={count}
                className="count display text-[12rem] text-gold"
                style={{
                    WebkitTextStroke: "14px #101830",
                    paintOrder: "stroke fill",
                }}
            >
                {count || ""}
            </span>
        </div>
    );
}
