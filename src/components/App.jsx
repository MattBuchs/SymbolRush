"use client";

import { useEffect, useState } from "react";
import Home from "@/components/home/Home";
import ArenaGame from "@/components/play/ArenaGame";
import DuelGame from "@/components/play/DuelGame";
import Results from "@/components/play/Results";
import SoloGame from "@/components/play/SoloGame";
import { parseChallenge } from "@/game/challenge";
import { replayConfig } from "@/game/modes";
import { applyResult } from "@/game/progress";
import { play } from "@/hooks/sound";
import { getProgress, saveProgress } from "@/hooks/useProgress";

const GAMES = { arena: ArenaGame, duel: DuelGame };

export default function App() {
    const [screen, setScreen] = useState({ name: "home" });
    const [challenge, setChallenge] = useState(null);

    useEffect(() => {
        setChallenge(parseChallenge(window.location.search));
    }, []);

    const start = (config) => {
        window.scrollTo(0, 0);
        setScreen((previous) => ({
            name: "play",
            config,
            run: (previous.run ?? 0) + 1, // force une partie neuve
        }));
    };

    const goHome = () => {
        window.scrollTo(0, 0);
        setScreen((previous) => ({ name: "home", run: previous.run }));
    };

    const finish = (result) => {
        const { progress, rewards } = applyResult(getProgress(), result);
        saveProgress(progress);
        if (rewards.record || rewards.levelUp || result.won) play("win");
        setScreen((previous) => ({
            name: "results",
            result,
            rewards,
            run: previous.run,
        }));
    };

    const dismissChallenge = () => {
        setChallenge(null);
        window.history.replaceState(null, "", window.location.pathname);
    };

    if (screen.name === "play") {
        const Game = GAMES[screen.config.mode] ?? SoloGame;
        return (
            <Game
                key={screen.run}
                config={screen.config}
                onFinish={finish}
                onRestart={() => start(replayConfig(screen.config))}
                onQuit={goHome}
            />
        );
    }
    if (screen.name === "results") {
        return (
            <Results
                result={screen.result}
                rewards={screen.rewards}
                onReplay={() => start(replayConfig(screen.result.config))}
                onHome={goHome}
            />
        );
    }
    return (
        <Home
            challenge={challenge}
            onDismissChallenge={dismissChallenge}
            onStart={start}
        />
    );
}
