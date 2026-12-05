import { createFileRoute } from "@tanstack/react-router";
import { Kiosk } from "@/components/kiosk/Kiosk";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "касса самообслуживания — золотое яблоко" },
      {
        name: "description",
        content: "интерактивный прототип кассы самообслуживания в стиле золотого яблока.",
      },
      { property: "og:title", content: "касса самообслуживания — золотое яблоко" },
      {
        property: "og:description",
        content: "интерактивный прототип кассы самообслуживания.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Kiosk,
});
