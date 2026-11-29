import type { Metadata } from "next";

import { EventWeeks } from "@/components/content/event-weeks";
import { EmptyState } from "@/components/ui/empty-state";
import { buildMetadata } from "@/lib/seo";
import { getCurrentUser } from "@/lib/session";
import { listEvents } from "@/server/queries/events";

export const metadata: Metadata = buildMetadata({
  title: "Agenda · Activité Discord",
  description: "L'agenda du hub, dans un salon Discord.",
  path: "/discord/agenda",
  noIndex: true,
});

/** L'agenda dans l'activité : ce que l'agenda du site montre au même lecteur.
 *  Sans compte lié, les scènes publiques ; avec, aussi les privées qu'il peut
 *  lire — sa session arrive en `Authorization: Bearer`. */
export default async function DiscordAgendaPage() {
  const user = await getCurrentUser();
  const events = await listEvents({ viewer: user, limit: 60 });
  return (
    <div className="mx-auto max-w-[1080px] px-gutter-mobile py-6">
      <h1 className="sr-only">Agenda des évènements</h1>
      {events.length === 0 ? <EmptyState title="Aucun évènement annoncé" /> : <EventWeeks events={events} />}
    </div>
  );
}
