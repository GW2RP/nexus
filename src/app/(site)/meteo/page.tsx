import type { Metadata } from "next";

import { WeatherReport } from "@/components/weather/weather-report";
import { buildMetadata } from "@/lib/seo";
import { getCurrentWeather, getUpcomingWeather } from "@/server/queries/weather";

export const metadata: Metadata = buildMetadata({
  title: "Météo des régions",
  description:
    "La météo tyrienne en cours et les tranches à venir : dégagé, nuages, pluie fine, orage, brume ou neige, région par région.",
  path: "/meteo",
  keywords: ["météo tyrienne", "saisons Guild Wars 2 RP"],
});

// La page lit le dernier pas de simulation : elle se rend à la requête.
export const dynamic = "force-dynamic";

export default async function WeatherPage() {
  const [current, upcoming] = await Promise.all([getCurrentWeather(), getUpcomingWeather(12)]);
  return (
    <div className="mx-auto max-w-[1080px] px-gutter-mobile py-10 md:px-gutter-app xl:px-gutter-desktop">
      <WeatherReport current={current} upcoming={upcoming} />
    </div>
  );
}
