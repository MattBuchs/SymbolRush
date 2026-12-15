import Image from "next/image";
import { memo } from "react";
import logo from "../../../public/img/symbolrush-rogne.png";

const percent = (v) => `${(50 + v * 50).toFixed(2)}%`;

function SymbolCard({
    card,
    onPick,
    hit = null,
    wrong = null,
    keep = null,
    down = false,
    spin = false,
    mono = false,
    label,
    className = "",
}) {
    const stateOf = (symbol) => {
        if (symbol === hit) return "hit";
        if (symbol === wrong) return "wrong";
        return keep && !keep.includes(symbol) ? "off" : undefined;
    };

    return (
        <div
            className={`card ${className}`}
            data-down={down}
            data-spin={spin || undefined}
            data-mono={mono || undefined}
            role="group"
            aria-label={label}
        >
            <div className="card-flip">
                <div className="card-face" inert={down}>
                    <div className="card-symbols">
                        {card.items.map(({ symbol, x, y, r, tilt }) => (
                            <button
                                key={symbol}
                                type="button"
                                className="symbol"
                                data-state={stateOf(symbol)}
                                aria-disabled={!onPick}
                                tabIndex={onPick ? 0 : -1}
                                // pointerdown réagit plus vite que click ;
                                // click ne sert plus qu'au clavier (detail 0).
                                onPointerDown={(e) =>
                                    e.button === 0 && onPick?.(symbol)
                                }
                                onClick={(e) =>
                                    e.detail === 0 && onPick?.(symbol)
                                }
                                style={{
                                    left: percent(x),
                                    top: percent(y),
                                    width: `${(r * 100).toFixed(2)}%`,
                                    height: `${(r * 100).toFixed(2)}%`,
                                    fontSize: `calc(var(--c) * ${(r * 0.8).toFixed(4)})`,
                                }}
                            >
                                <span
                                    className="symbol-glyph"
                                    style={{ "--tilt": `${tilt}deg` }}
                                >
                                    {symbol}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>
                <div className="card-face card-back" aria-hidden="true">
                    <Image src={logo} alt="" sizes="300px" />
                </div>
            </div>
        </div>
    );
}

export default memo(SymbolCard);
