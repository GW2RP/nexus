import type { Metadata } from "next";

import { MapExplorer } from "@/components/map/map-explorer";
import { canContribute } from "@/lib/permissions";
import { buildMetadata } from "@/lib/seo";
import { getCurrentUser } from "@/lib/session";
import { listEvents } from "@/server/queries/events";
import { listPlacesForMap } from "@/server/queries/places";
import { listRumorsForMap } from "@/server/queries/rumors";
import { getWeatherAreas, listTerrainZones } from "@/server/queries/weather";

export const metadata: Metadata = buildMetadata({
  title: "Carte · Activité Discord",
  description: "La carte de Tyrie du hub, dans un salon Discord.",
  path: "/discord/carte",
  noIndex: true,
});

/** La carte dans l'activité : celle du site, tuiles par la correspondance
 *  `/tuiles`. Ses fiches et ses propositions s'ouvrent dans le navigateur. */
export default async function DiscordMapPage() {
  const user = await getCurrentUser();
  const [places, events, rumors, zones, areas] = await Promise.all([
    listPlacesForMap(),
    listEvents({ viewer: user, limit: 60 }),
    listRumorsForMap(),
    listTerrainZones(),
    getWeatherAreas(),
  ]);
  return (
    <>
      <h1 className="sr-only">La carte de Tyrie</h1>
      <MapExplorer
        places={places}
        events={events}
        rumors={rumors}
        zones={zones}
        areas={areas}
        canPropose={canContribute(user)}
        fill
      />
    </>
  );
}
