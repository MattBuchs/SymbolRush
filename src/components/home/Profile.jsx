import { formatNumber, formatTime } from "@/game/format";
import { BADGES, levelFromXp, xpForLevel } from "@/game/progress";

export default function Profile({ progress, streak }) {
    const { bestRush, bestSprint, badges } = progress;
    const level = levelFromXp(progress.xp);
    const stats = [
        ["Niveau", level],
        ["Record Rush", bestRush ? `${formatNumber(bestRush)} pts` : "–"],
        ["Record Sprint", bestSprint === null ? "–" : formatTime(bestSprint)],
        ["Parties", formatNumber(progress.games)],
        ["Symboles trouvés", formatNumber(progress.found)],
        ["Jours d'affilée", streak],
    ];

    return (
        <>
            <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                {stats.map(([label, value]) => (
                    <div
                        key={label}
                        className="flex flex-col-reverse justify-end"
                    >
                        <dt className="text-sm">{label}</dt>
                        <dd className="display text-3xl tabular-nums">
                            {value}
                        </dd>
                    </div>
                ))}
            </dl>
            <p className="mt-4 font-bold">
                Encore {xpForLevel(level + 1) - progress.xp} XP avant le niveau{" "}
                {level + 1}
            </p>

            <h3 className="display mb-3 mt-7 text-2xl">
                Badges : {badges.length} sur {BADGES.length}
            </h3>
            <ul className="grid gap-2 sm:grid-cols-2">
                {BADGES.map(({ id, icon, name, goal }) => {
                    const owned = badges.includes(id);
                    return (
                        <li
                            key={id}
                            className={`flex items-center gap-3 rounded-2xl px-3 py-2 ${owned ? "bg-gold/40" : "bg-ink/5"}`}
                        >
                            <span
                                className={`text-3xl ${owned ? "" : "opacity-30 grayscale"}`}
                                aria-hidden="true"
                            >
                                {icon}
                            </span>
                            <span>
                                <span className="block font-bold leading-tight">
                                    {name}
                                    {owned && (
                                        <span className="sr-only"> (obtenu)</span>
                                    )}
                                </span>
                                <span className="block text-sm leading-tight">
                                    {goal}
                                </span>
                            </span>
                        </li>
                    );
                })}
            </ul>
        </>
    );
}
