import { createFileRoute } from "@tanstack/react-router";
import { Kiosk } from "@/components/kiosk/Kiosk";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Касса самообслуживания — Золотое Яблоко" },
      {
        name: "description",
        content: "Интерактивный прототип кассы самообслуживания в стиле Золотого Яблока.",
      },
      { property: "og:title", content: "Касса самообслуживания — Золотое Яблоко" },
      {
        property: "og:description",
        content: "Интерактивный прототип кассы самообслуживания.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Kiosk,
});
