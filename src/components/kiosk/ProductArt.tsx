const imgs = import.meta.glob("../../assets/products/*.jpg", {
  eager: true,
  import: "default",
}) as Record<string, string>;
export const productImg = (id: string) => imgs[`../../assets/products/${id}.jpg`];

let preloaded: HTMLImageElement[] | null = null;

/** Preload and decode all product and gift sample thumbnails into browser cache. */
export function preloadProductImages() {
  if (typeof window === "undefined" || preloaded) return;
  preloaded = Object.entries(imgs)
    .filter(([key]) => !key.endsWith("/hero.jpg"))
    .map(([, src]) => {
      const img = new Image();
      img.decoding = "async";
      img.src = src;
      img.decode?.().catch(() => {});
      return img;
    });
}

export function ProductArt({ id, size = 96 }: { id: string; size?: number }) {
  return (
    <div
      className="shrink-0 overflow-hidden rounded-lg bg-[#f6efdd]"
      style={{ width: size, height: size }}
    >
      <img
        src={productImg(id)}
        alt=""
        width={size}
        height={size}
        loading="eager"
        decoding="sync"
        className="size-full object-contain"
      />
    </div>
  );
}
