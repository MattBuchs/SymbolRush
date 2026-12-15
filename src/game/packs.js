import { ALL_EMOJIS } from "./emojis.js";

const list = (text) => text.trim().split(/\s+/);

// Chaque pack contient au moins 57 symboles : un paquet complet de cartes à 8.
export const PACKS = [
    {
        id: "mix",
        name: "Méli-mélo",
        cover: "🤖",
        level: 1,
        symbols: list(`🤖 👻 🦄 🐙 🦋 🐢 🦖 🐝 🦊 🐸 🐧 🍕 🍔 🍩 🍉 🍌 🍒 🥑 🥕 🌽
            🍄 🌵 🌹 🍀 🌈 ⚡ 🔥 🌙 ⭐ ☂️ ⚓ ⚽ 🏀 🎈 🎁 🎸 🎲 🎯 🎨 🏆 🚀 🚗 🚲 ⛵ 🏠 🔑
            💎 💡 📷 ⏰ ✂️ 🔔 👑 👓 🎩 💀 💋 ❤️ 🧲 ☕`),
    },
    {
        id: "animaux",
        name: "Ménagerie",
        cover: "🦊",
        level: 2,
        symbols: list(`🐶 🐱 🐭 🐹 🐰 🦊 🐻 🐼 🐨 🐯 🦁 🐮 🐷 🐸 🐵 🐔 🐧 🐤 🦆 🦅
            🦉 🦇 🐺 🐗 🐴 🦄 🐝 🐛 🦋 🐌 🐞 🐜 🦂 🐢 🐍 🦎 🦖 🐙 🦑 🦐 🦞 🦀 🐡 🐬
            🐳 🦈 🐊 🦓 🦍 🐘 🐪 🦒 🦘 🐑 🦙 🦌 🦚 🦜 🦩 🦔`),
    },
    {
        id: "gourmand",
        name: "Gourmandise",
        cover: "🍩",
        level: 3,
        symbols: list(`🍏 🍐 🍊 🍋 🍌 🍉 🍇 🍓 🍒 🍑 🥭 🍍 🥥 🥝 🍅 🍆 🥑 🥦 🥒 🌽
            🥕 🧄 🧅 🥔 🥐 🍞 🥖 🥨 🧀 🥚 🥞 🧇 🥓 🥩 🍗 🌭 🍔 🍟 🍕 🥪 🌮 🥗 🍝 🍣
            🍤 🍙 🍦 🍩 🍪 🎂 🧁 🍫 🍬 🍭 🍿 🥜 🍯 🥛 ☕ 🥤`),
    },
    {
        id: "aventure",
        name: "Grande aventure",
        cover: "🚀",
        level: 5,
        symbols: list(`🚗 🚌 🚓 🚑 🚒 🚜 🚲 🛵 🚂 ✈️ 🚀 🛸 🚁 ⛵ ⚓ 🚧 🚦 🗿 🗽 🗼
            🏰 🎡 🎢 🎠 ⛲ 🏝️ 🌋 ⛺ 🏠 🌍 🧭 🗺️ 🔦 🎒 📷 🔭 🪂 🏄 ⛷️ 🚣 🧗 🌵 🌴 🌈
            ⚡ 🔥 ❄️ 🌊 🌙 ☀️ ⭐ 🪐 ☄️ 🧳 🏹 🗡️ 💎 🔑 👑 🏴‍☠️`),
    },
    {
        id: "emotions",
        name: "Grimaces",
        cover: "🤪",
        level: 7,
        symbols: list(`😃 😂 😉 😇 😍 🤩 😘 😛 🤪 🤑 🤗 🤭 🤫 🤔 🤐 🤨 😶 😏 🙄 😬
            🤥 😴 😷 🤒 🤕 🤢 🤮 🤧 🥵 🥶 🥴 😵 🤯 🤠 🥳 😎 🤓 🧐 😮 🥺 😨 😭 😱 🥱
            😤 😡 🤬 😈 💀 💩 🤡 👹 👺 👻 👽 👾 🤖 🎃 😺 🙈`),
    },
];

export const getPack = (id) => PACKS.find((p) => p.id === id) ?? PACKS[0];

export const symbolsFor = (packId, size) =>
    size > 8 ? ALL_EMOJIS : getPack(packId).symbols;
