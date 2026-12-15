"use client";

import { useEffect } from "react";

// Fait avancer le moteur à chaque image tant que la partie tourne.
export function useGameLoop(engine, running) {
    useEffect(() => {
        if (!running) return;
        let last = performance.now();
        let frame = requestAnimationFrame(function loop(now) {
            engine.tick(Math.min(Math.max(now - last, 0), 100));
            last = now;
            frame = requestAnimationFrame(loop);
        });
        return () => cancelAnimationFrame(frame);
    }, [engine, running]);
}
