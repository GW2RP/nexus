import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { BandeauNouvelAn } from "@/components/saisons/bandeau-nouvel-an";
import { premierInstantDeLAn, saisonEnCours } from "@/lib/saisons";
import { toTyrianDate } from "@/lib/tyrian-calendar";

/** Les pages de contenu : en-tête, contenu, pied. La carte et l'administration
 *  ont leurs propres mises en page plein écran. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  const now = new Date();
  const saison = saisonEnCours(now);
  const minuit = premierInstantDeLAn(now);

  return (
    <div className="flex min-h-dvh flex-col bg-ground">
      {saison === "nouvel-an" ? (
        <BandeauNouvelAn
          minuit={minuit.getTime()}
          annee={toTyrianDate(minuit).year}
          maintenant={now.getTime()}
        />
      ) : null}
      <SiteHeader saison={saison} />
      <main id="contenu" className="flex-1">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
