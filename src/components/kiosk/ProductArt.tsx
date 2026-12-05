const imgs = import.meta.glob("../../assets/products/*.jpg", {
  eager: true,
  import: "default",
}) as Record<string, string>;
export const productImg = (id: string) => imgs[`../../assets/products/${id}.jpg`];

export function ProductArt({ id, size = 96 }: { id: string; size?: number }) {
  return (
    <img
      src={productImg(id)}
      alt=""
      width={size}
      height={size}
      loading="lazy"
      className="shrink-0 rounded-2xl object-cover"
      style={{ width: size, height: size }}
    />
  );
}
