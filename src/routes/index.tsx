import { createFileRoute } from "@tanstack/react-router";
import { Kiosk } from "@/components/kiosk/Kiosk";

export const Route = createFileRoute("/")({
  head: () => {
    const ogImage = `${import.meta.env.BASE_URL}og-image.jpg`;
    return {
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
        { property: "og:image", content: ogImage },
        { property: "og:image:type", content: "image/jpeg" },
        { property: "og:image:width", content: "1200" },
        { property: "og:image:height", content: "630" },
        { property: "og:image:alt", content: "Касса самообслуживания — Золотое Яблоко" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:image", content: ogImage },
      ],
    };
  },
  component: Kiosk,
});
