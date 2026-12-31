"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { EtincelleIcon } from "@/components/saisons/feux-d-artifice";

const MS_PAR_MINUTE = 60_000;

/** « L'an 1340 commence dans 8 h 43 » jusqu'à minuit, « Bonne année » ensuite.
 *  Le compte se lit en minutes : des secondes qui défilent tireraient l'œil de
 *  tout l'écran pour une précision dont personne n'a besoin. */
function message(reste: number, annee: number): string {
  if (reste <= 0) return `Bonne année ${annee} en Tyrie.`;
  const minutes = Math.ceil(reste / MS_PAR_MINUTE);
  if (minutes > 24 * 60) return `L'an ${annee} commence demain à minuit.`;
  const heures = Math.floor(minutes / 60);
  const reliquat = minutes % 60;
  if (heures === 0) return `L'an ${annee} commence dans ${reliquat} min.`;
  return `L'an ${annee} commence dans ${heures} h ${String(reliquat).padStart(2, "0")}.`;
}

/** Le bandeau du nouvel an, posé au-dessus de l'en-tête.
 *
 *  Toujours de nuit (`data-theme="dark"`) : c'est un réveillon, et un trait d'or
 *  sur la nuit se détache de l'en-tête parchemin comme de l'en-tête sombre.
 *  L'instant de minuit arrive du serveur, calculé à l'heure du jeu ; le
 *  navigateur ne fait que compter jusqu'à lui. */
export function BandeauNouvelAn({
  minuit,
  annee,
  maintenant,
}: {
  /** Minuit du 1er janvier, en millisecondes. */
  minuit: number;
  /** L'année tyrienne qui commence à minuit. */
  annee: number;
  /** L'heure du rendu serveur, pour que la première peinture dise juste. */
  maintenant: number;
}) {
  const [now, setNow] = useState(maintenant);

  useEffect(() => {
    const minuterie = window.setInterval(() => setNow(Date.now()), 15_000);
    return () => window.clearInterval(minuterie);
  }, []);

  const passe = now >= minuit;

  return (
    <div data-theme="dark" className="border-b border-gold bg-ground text-ink">
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-center gap-x-4 gap-y-1 px-gutter-mobile py-2 text-center md:px-gutter-app xl:px-gutter-desktop">
        <p className="flex items-center gap-2 eyebrow text-gold-eyebrow">
          <EtincelleIcon size={14} />
          {(passe ? `1 ZÉPHYR ${annee}` : "RÉVEILLON").toLocaleUpperCase("fr-FR")}
        </p>
        <p className="meta text-ink-body" aria-live="off" suppressHydrationWarning>
          {message(minuit - now, annee)}
        </p>
        <Link
          href="/evenements"
          className="meta text-gold-ink underline underline-offset-4 hover:text-ink"
        >
          {passe ? "Les premières scènes de l'année" : "Les scènes du réveillon"}
        </Link>
      </div>
    </div>
  );
}
