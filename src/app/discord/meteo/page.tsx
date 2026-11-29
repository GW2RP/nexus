import type { Metadata } from "next";

import { WeatherReport } from "@/components/weather/weather-report";
import { buildMetadata } from "@/lib/seo";
import { getCurrentWeather, getUpcomingWeather } from "@/server/queries/weather";

export const metadata: Metadata = buildMetadata({
  title: "Météo · Activité Discord",
  description: "La météo tyrienne du hub, dans un salon Discord.",
  path: "/discord/meteo",
  noIndex: true,
});

// La page lit le dernier pas de simulation : elle se rend à la requête.
export const dynamic = "force-dynamic";

export default async function DiscordWeatherPage() {
  const [current, upcoming] = await Promise.all([getCurrentWeather(), getUpcomingWeather(12)]);
  return (
    <div className="mx-auto max-w-[1080px] px-gutter-mobile py-6">
      <WeatherReport current={current} upcoming={upcoming} />
    </div>
  );
}
