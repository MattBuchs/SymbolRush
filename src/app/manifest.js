export default function manifest() {
    return {
        name: "SymbolRush",
        short_name: "SymbolRush",
        description: "Trouve le symbole commun, vite !",
        lang: "fr",
        start_url: "/",
        display: "standalone",
        background_color: "#22aee0",
        theme_color: "#22aee0",
        icons: [{ src: "/favicon.ico", sizes: "any", type: "image/x-icon" }],
    };
}
