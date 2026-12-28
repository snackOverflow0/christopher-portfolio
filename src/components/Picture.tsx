import type { ImgHTMLAttributes } from "react";
import sizeList from "../data/image-sizes.json";

const known = sizeList as Record<string, number[] | undefined>;

interface Props extends Omit<ImgHTMLAttributes<HTMLImageElement>, "srcSet"> {
  src: string;
  alt: string;
  /** How wide the picture is drawn, e.g. "130px". The browser picks the smallest copy that fits. */
  sizes: string;
}

// An image that loads a copy close to the size it's shown at. The copies come from `npm run images`;
// a picture that hasn't been through it still works, at full size.
export default function Picture({ src, sizes, ...rest }: Props) {
  const size = known[src];
  if (!size) return <img src={src} {...rest} />;
  const [width, height] = size;
  const copies = [400, 800].filter((w) => width > w).map((w) => `${src.replace(/\.webp$/, `-${w}.webp`)} ${w}w`);
  return <img srcSet={[...copies, `${src} ${width}w`].join(", ")} sizes={sizes} src={src} width={width} height={height} {...rest} />;
}
