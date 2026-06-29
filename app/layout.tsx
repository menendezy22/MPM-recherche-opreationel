import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MPM · Méthode des Potentiels Métra",
  description:
    "Outil d'ordonnancement de projet : calcul des dates au plus tôt/au plus tard, marges et chemin critique selon la Méthode des Potentiels Métra (Bernard Roy, 1958).",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <body className="font-body antialiased">{children}</body>
    </html>
  );
}
