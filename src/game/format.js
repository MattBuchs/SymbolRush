export function formatTime(ms) {
    const tenths = Math.floor(ms / 100);
    const minutes = Math.floor(tenths / 600);
    const seconds = Math.floor((tenths % 600) / 10);
    const rest = `${seconds},${tenths % 10}`;
    return minutes ? `${minutes}:${rest.padStart(4, "0")}` : `${rest} s`;
}

export const formatNumber = (n) => n.toLocaleString("fr-FR");
