"use client";

import { useEffect, useId, useRef } from "react";
import { Cross } from "./icons";

export default function Modal({ title, onClose, children, closeLabel = "Fermer" }) {
    const ref = useRef(null);
    const titleId = useId();

    useEffect(() => {
        const dialog = ref.current;
        dialog.showModal();
        dialog.querySelector("[data-autofocus]")?.focus();
        return () => dialog.close();
    }, []);

    return (
        <dialog
            ref={ref}
            aria-labelledby={titleId}
            onCancel={(e) => {
                e.preventDefault();
                onClose();
            }}
            onPointerDown={(e) => e.target === ref.current && onClose()}
            className="panel m-auto max-h-[90dvh] w-[min(94vw,34rem)] overflow-y-auto p-0 text-ink"
        >
            <div className="p-5 sm:p-7">
                <div className="mb-5 flex items-center justify-between gap-4">
                    <h2 id={titleId} className="display text-4xl">
                        {title}
                    </h2>
                    <button
                        type="button"
                        className="btn btn-icon flex-none"
                        onClick={onClose}
                        aria-label={closeLabel}
                    >
                        <Cross />
                    </button>
                </div>
                {children}
            </div>
        </dialog>
    );
}
