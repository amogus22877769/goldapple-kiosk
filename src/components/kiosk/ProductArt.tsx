const imgs = import.meta.glob("../../assets/products/*.jpg", {
  eager: true,
  import: "default",
}) as Record<string, string>;
export const productImg = (id: string) => imgs[`../../assets/products/${id}.jpg`];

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
        loading="lazy"
        className="size-full object-contain"
      />
    </div>
  );
}
