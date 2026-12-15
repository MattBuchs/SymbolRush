/** @type {import('tailwindcss').Config} */
const config = {
    content: ["./src/**/*.{js,jsx}"],
    theme: {
        extend: {
            colors: {
                ink: "#101830",
                sky: "#22aee0",
                gold: "#ffb722",
                coral: "#f7644a",
                mint: "#37c48a",
                lilac: "#a99bff",
                paper: "#fffdf7",
            },
            fontFamily: {
                display: ["var(--font-display)", "Impact", "sans-serif"],
                body: ["var(--font-body)", "system-ui", "sans-serif"],
            },
        },
    },
    plugins: [],
};

export default config;
