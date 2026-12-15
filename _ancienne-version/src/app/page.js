"use client";

import { useEffect, useState } from "react";
import Header from "@/components/Header/Header";
import Game from "@/components/Game/Game";
import Utils from "@/components/Utils/Utils";

export default function Home() {
    const [fictionalCard, setFictionalCard] = useState(true);
    const [isWindow, setIsWindow] = useState(false);

    useEffect(() => {
        if (typeof window !== "undefined") {
            setIsWindow(true);
        }
    }, []);

    return (
        <>
            <Header />
            {isWindow && (
                <main>
                    <Game setFictionalCard={setFictionalCard} />
                    <Utils fictionalCard={fictionalCard} />
                </main>
            )}
        </>
    );
}
