import type { SVGProps } from "react";

import { cn } from "@/lib/utils";

/** Les feux d'artifice du nouvel an, au trait.
 *
 *  Pas de lueur, pas de dégradé : des rayons d'or et de carmin qui s'ouvrent,
 *  dessinés comme les icônes du système — `currentColor`, trait rond, aucun
 *  remplissage. Chaque gerbe s'ouvre et s'éteint à son tour (`.gerbe` dans
 *  `globals.css`) ; sous `prefers-reduced-motion`, elles restent ouvertes et
 *  immobiles. Purement décoratif : `aria-hidden`. */

type Gerbe = {
  x: number;
  y: number;
  rayon: number;
  rayons: number;
  /** Décalage de l'animation, en secondes. */
  retard: number;
  couleur: "or" | "carmin";
};

const GERBES: Gerbe[] = [
  { x: 250, y: 74, rayon: 60, rayons: 16, retard: 0, couleur: "or" },
  { x: 120, y: 112, rayon: 40, rayons: 12, retard: 1.4, couleur: "carmin" },
  { x: 400, y: 120, rayon: 36, rayons: 12, retard: 2.6, couleur: "or" },
  { x: 40, y: 52, rayon: 24, rayons: 10, retard: 3.5, couleur: "or" },
  { x: 452, y: 40, rayon: 22, rayons: 8, retard: 0.8, couleur: "carmin" },
];

/** Les rayons d'une gerbe : un trait qui part à un tiers du rayon, pour laisser
 *  au cœur le vide d'une explosion, et un point au bout. */
function rayonsDe({ x, y, rayon, rayons }: Gerbe) {
  return Array.from({ length: rayons }, (_, rang) => {
    const angle = (rang / rayons) * Math.PI * 2;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const arrondi = (v: number) => Math.round(v * 10) / 10;
    return {
      x1: arrondi(x + cos * rayon * 0.34),
      y1: arrondi(y + sin * rayon * 0.34),
      x2: arrondi(x + cos * rayon * 0.86),
      y2: arrondi(y + sin * rayon * 0.86),
      px: arrondi(x + cos * rayon),
      py: arrondi(y + sin * rayon),
    };
  });
}

export function FeuxDArtifice({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 480 200"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      aria-hidden="true"
      focusable="false"
      className={cn("pointer-events-none", className)}
    >
      {GERBES.map((gerbe) => (
        <g
          key={`${gerbe.x}-${gerbe.y}`}
          className={cn("gerbe", gerbe.couleur === "or" ? "text-gold-ink" : "text-crimson-ink")}
          style={{
            animationDelay: `${gerbe.retard}s`,
            transformOrigin: `${gerbe.x}px ${gerbe.y}px`,
          }}
        >
          {/* La traîne de la fusée, du bas jusqu'au cœur de la gerbe. */}
          <path
            d={`M ${gerbe.x} 200 L ${gerbe.x} ${gerbe.y + gerbe.rayon * 0.4}`}
            strokeDasharray="2 7"
            strokeWidth={1.2}
            className="traine"
          />
          {rayonsDe(gerbe).map((r, rang) => (
            <g key={rang}>
              <path d={`M ${r.x1} ${r.y1} L ${r.x2} ${r.y2}`} />
              <path d={`M ${r.px} ${r.py} l 0 0`} strokeWidth={2.6} />
            </g>
          ))}
        </g>
      ))}
    </svg>
  );
}

/** L'étincelle du bandeau : une étoile à quatre branches, au trait. */
export function EtincelleIcon({
  size = 16,
  className,
  ...props
}: SVGProps<SVGSVGElement> & { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.3}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={cn("shrink-0", className)}
      {...props}
    >
      <path d="M8 1.5 L9.3 6.7 L14.5 8 L9.3 9.3 L8 14.5 L6.7 9.3 L1.5 8 L6.7 6.7 Z" />
    </svg>
  );
}
