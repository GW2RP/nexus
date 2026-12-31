/** Les habillages de saison du hub.
 *
 *  Un habillage ne change pas les jetons — `tokens.css` reste la sortie du
 *  design system — : il **ajoute** des éléments dessinés avec eux (un bandeau,
 *  un dessin au trait) le temps de quelques jours, puis disparaît de lui-même.
 *  Rien à retirer à la main le 4 janvier.
 *
 *  La période se juge sur le **jour civil du serveur de jeu**, comme la date
 *  tyrienne : à Paris, minuit sonne pour tout le monde au même instant.
 */

import { fromGameCivil, gameCivil } from "@/lib/game-time";

export type Saison = "nouvel-an";

/** Du 30 décembre au 3 janvier inclus : la veille du réveillon pour l'annoncer,
 *  et les premiers jours du Zéphyr pour le souhaiter. */
function estNouvelAn(month: number, day: number): boolean {
  return (month === 12 && day >= 30) || (month === 1 && day <= 3);
}

/** L'habillage en cours, ou `null`.
 *
 *  `SAISON_FORCEE=nouvel-an` le pose hors période : c'est ce qui permet de le
 *  regarder en développement ou sur une préversion. */
export function saisonEnCours(now: Date): Saison | null {
  if (process.env.SAISON_FORCEE === "nouvel-an") return "nouvel-an";
  const civil = gameCivil(now);
  return estNouvelAn(civil.month, civil.day) ? "nouvel-an" : null;
}

/** Le premier instant de l'année que la période célèbre — minuit du 1er janvier
 *  à l'heure du serveur de jeu. En décembre, c'est l'année qui vient ; en
 *  janvier, celle qui vient de commencer. */
export function premierInstantDeLAn(now: Date): Date {
  const civil = gameCivil(now);
  const annee = civil.month === 12 ? civil.year + 1 : civil.year;
  return fromGameCivil(annee, 1, 1, 0, 0);
}
