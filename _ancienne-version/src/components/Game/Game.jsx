"use client";

import { useCallback, useEffect, useState } from "react";
import Timer from "../Timer/Timer";
import { shuffle } from "@/utils/randomFunctions";
import { generateSymbolCards } from "@/utils/generateSymbol";
import { handleCheckSymbol as handleCheckSymbolUtil } from "@/utils/handleCheckSymbol";
import Settings from "../Settings/Settings";

export default function Game({ setFictionalCard }) {
    const localStorageSettings = JSON.parse(localStorage.getItem("settings"));

    const [cards, setCards] = useState([]);
    const [cardsDisplayed, setCardsDisplayed] = useState([]);
    const [symbols, setSymbols] = useState([]);
    const [counter, setCounter] = useState(null);
    const [error, setError] = useState(null);
    const [cardsIndex, setCardsIndex] = useState(3);
    const [animatedCard, setAnimatedCard] = useState(null); // Carte animée (index)
    const [animatedCard2, setAnimatedCard2] = useState(false);
    const [animatedStart, setAnimatedStart] = useState(false);
    const [gameStarted, setGameStarted] = useState(false);
    const [settingsDisplayed, setSettingsDisplayed] = useState(true);
    const [isFinished, setIsFinished] = useState(false);
    const [settings, setSettings] = useState({
        expiryTimestamp: localStorageSettings?.expiryTimestamp || {
            value: 1,
            min: 1,
            max: 60,
        },
        timerType: localStorageSettings?.timerType || "stopwatch",
        nbCards: localStorageSettings?.nbCards || {
            value: 57,
            min: 5,
            max: 57,
        },
        nbSymbolPerCard: localStorageSettings?.nbSymbolPerCard || {
            value: 8,
            min: 3,
            max: 20,
            class: "text-[3rem]",
        },
    });

    const handleCheckSymbol = useCallback(
        (e) => {
            handleCheckSymbolUtil(
                e,
                cards,
                cardsIndex,
                counter,
                setCounter,
                setFictionalCard,
                setAnimatedCard,
                setAnimatedCard2,
                setCardsDisplayed,
                setCardsIndex,
                setIsFinished
            );
        },
        [
            cards,
            cardsIndex,
            counter,
            setCounter,
            setFictionalCard,
            setAnimatedCard,
            setAnimatedCard2,
            setCardsDisplayed,
            setCardsIndex,
            setIsFinished,
        ]
    );

    useEffect(() => {
        // Récupére les symboles depuis un fichier JSON
        const getSymbols = async () => {
            const apiUrl = "http://localhost:3000/emojis.json";

            try {
                const response = await fetch(apiUrl);
                const data = await response.json();

                setSymbols(data.emojis);
            } catch (error) {
                console.error(
                    "Erreur lors de la récupération des émojis :",
                    error
                );
            }
        };
        getSymbols();
    }, []);

    useEffect(() => {
        if (gameStarted) {
            setAnimatedStart(true);

            setTimeout(() => {
                setAnimatedStart(false);
            }, 600);
            // Générer les cartes
            const cardsGenerated = generateSymbolCards(
                settings.nbSymbolPerCard.value,
                symbols,
                setCounter,
                setError
            );

            if (!cardsGenerated) return;

            const shuffleCards = shuffle(cardsGenerated);
            const finalCards = shuffleCards.slice(0, settings.nbCards.value);

            setCards(finalCards);
            setCounter(finalCards.length - 1);
            setCardsDisplayed([finalCards[0], finalCards[1], finalCards[2]]);
        }
    }, [gameStarted]);

    return (
        <section className="h-screen p-4">
            {!error && cards && cards.length > 0 && (
                <>
                    <ul className="flex flex-wrap justify-center gap-4">
                        {cardsDisplayed.map((card, index) => (
                            <li
                                key={index}
                                className={`absolute left-1/2 w-[300px] h-[300px] -translate-x-1/2 -translate-y-1/2 perspective-[2000px] perspective-origin-top ${
                                    index <= 1 ? "z-20" : "z-10"
                                } ${
                                    animatedCard === index
                                        ? "animate-move-up"
                                        : ""
                                }`}
                                style={{
                                    top: `${index <= 0 ? "25%" : "75%"}`,
                                }}
                            >
                                <div
                                    className={`relative w-full h-full shadow-md transform-style-3d transition-transform duration-500 ${
                                        animatedCard2
                                            ? index > 1
                                                ? "animate-rotateCard"
                                                : ""
                                            : ""
                                    } ${
                                        animatedStart
                                            ? "animate-rotateCard"
                                            : ""
                                    }`}
                                >
                                    <div className="bg-slate-50 w-full h-full flex justify-center items-center flex-wrap gap-1 p-4 rounded-lg border border-black absolute backface-hidden">
                                        {card.map((symbol, indexSymbol) => (
                                            <button
                                                key={`${index}-${indexSymbol}`}
                                                onClick={(e) =>
                                                    handleCheckSymbol(e)
                                                }
                                                disabled={index <= 0}
                                                className={`${
                                                    settings.nbSymbolPerCard
                                                        .value > 5
                                                        ? settings
                                                              .nbSymbolPerCard
                                                              .value > 8
                                                            ? settings
                                                                  .nbSymbolPerCard
                                                                  .value >= 12
                                                                ? settings
                                                                      .nbSymbolPerCard
                                                                      .value >
                                                                  15
                                                                    ? settings
                                                                          .nbSymbolPerCard
                                                                          .value >
                                                                      18
                                                                        ? "text-[220%]"
                                                                        : "text-[200%]"
                                                                    : "text-[250%]"
                                                                : "text-[280%]"
                                                            : "text-[320%]"
                                                        : "text-[380%]"
                                                } transition-transform${
                                                    index > 0
                                                        ? " hover:scale-[0.93] hover:opacity-85"
                                                        : ""
                                                }`}
                                            >
                                                {(index <= 1 && symbol) ||
                                                    (animatedCard2 && symbol)}
                                            </button>
                                        ))}
                                    </div>
                                    <div className="w-full h-full absolute backface-hidden rotate-y-180 bg-slate-300 rounded-lg border border-black p-3">
                                        <div className="w-full h-full bg-[url('/img/symbolrush.png')] bg-cover"></div>
                                    </div>
                                </div>
                            </li>
                        ))}
                    </ul>
                </>
            )}
            {symbols && symbols.length > 0 && settings.expiryTimestamp && (
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                    <Timer
                        settings={settings}
                        expiryTimestamp={settings.expiryTimestamp.value}
                        isGameStarted={gameStarted}
                        setGameStarted={setGameStarted}
                        timerType={settings.timerType}
                        setSettingsDisplayed={setSettingsDisplayed}
                        isFinished={isFinished}
                    />
                </div>
            )}
            <Settings
                settings={settings}
                setSettings={setSettings}
                isSettingsDisplayed={settingsDisplayed}
            />
        </section>
    );
}
