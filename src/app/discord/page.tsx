import type { Metadata } from "next";

import { ActivityBoardTab } from "@/components/discord/discord-activity";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Activité Discord",
  description: "Le panneau du hub, partagé dans un salon Discord.",
  path: "/discord",
  noIndex: true,
});

export default function DiscordBoardPage() {
  return <ActivityBoardTab />;
}
