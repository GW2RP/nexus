import { connection } from "next/server";
import { Suspense } from "react";

import { DiscordActivity } from "@/components/discord/discord-activity";
import { env } from "@/lib/env";

/** L'hôte public du magasin d'images. Dans l'activité, la CSP de Discord ne
 *  laisse passer que ce qui transite par son proxy : les images du magasin s'y
 *  servent par la correspondance `/stockage`, qu'il faut donc savoir écrire.
 *  Le jeton du magasin le porte : `vercel_blob_rw_<magasin>_<secret>`. */
function blobHost(): string {
  if (process.env.BLOB_PUBLIC_HOST) return process.env.BLOB_PUBLIC_HOST;
  const store = /^vercel_blob_rw_([^_]+)_/.exec(process.env.BLOB_READ_WRITE_TOKEN ?? "")?.[1];
  return store ? `${store.toLowerCase()}.public.blob.vercel-storage.com` : "";
}

/** Ce que Discord ouvre quand on lance l'activité : `proxy.ts` y réécrit la
 *  racine. La mise en page tient la connexion à Discord, et chaque onglet est
 *  une page en dessous. Hors de Discord, elle dit seulement qu'elle s'y lance. */
export default async function DiscordActivityLayout({ children }: { children: React.ReactNode }) {
  // Rendue à la requête : l'hôte du magasin se lit sur les variables du
  // déploiement, pas sur celles de la construction.
  await connection();
  return (
    <Suspense>
      <DiscordActivity clientId={env.discordClientId} blobHost={blobHost()}>
        {children}
      </DiscordActivity>
    </Suspense>
  );
}
