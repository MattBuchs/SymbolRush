import { Barlow, Barlow_Condensed } from "next/font/google";
import "./globals.css";

const display = Barlow_Condensed({
    subsets: ["latin"],
    weight: "800",
    style: "italic",
    variable: "--font-display",
});
const body = Barlow({
    subsets: ["latin"],
    weight: ["500", "700"],
    variable: "--font-body",
});

// Adresse publique du site : sert aux aperçus de lien (réseaux, messageries).
const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
        ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
        : "http://localhost:3000");

const title = "SymbolRush : trouve le symbole commun, vite !";
const description =
    "Deux cartes, un seul symbole en commun. Rush contre la montre, défi du jour, robots à battre et duel à deux sur le même écran. Gratuit, sans inscription.";

export const metadata = {
    metadataBase: new URL(siteUrl),
    title,
    description,
    openGraph: {
        title,
        description,
        locale: "fr_FR",
        type: "website",
        siteName: "SymbolRush",
        images: ["/img/symbolrush.png"],
    },
    twitter: { card: "summary_large_image" },
};

export const viewport = {
    themeColor: "#22aee0",
    width: "device-width",
    initialScale: 1,
    viewportFit: "cover",
};

export default function RootLayout({ children }) {
    return (
        <html lang="fr" className={`${display.variable} ${body.variable}`}>
            <body>{children}</body>
        </html>
    );
}
