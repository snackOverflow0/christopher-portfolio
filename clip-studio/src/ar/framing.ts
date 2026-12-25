// The camera picture and the clip have different shapes. The clip shows the largest centred part
// of the camera picture that fits its shape, like "object-fit: cover".

export type Size = { width: number; height: number };
/** A part of the camera picture, 0 to 1, measured from the top left. */
export type Crop = { x: number; y: number; width: number; height: number };

export function coverCrop(source: Size, output: Size, zoom = 1): Crop {
  const sourceShape = source.width / source.height;
  const outputShape = output.width / output.height;
  const z = Math.max(1, zoom);
  const width = Math.min(1, outputShape / sourceShape) / z;
  const height = Math.min(1, sourceShape / outputShape) / z;
  return { x: (1 - width) / 2, y: (1 - height) / 2, width, height };
}

/** From a point in the camera picture to a point in the clip, both 0 to 1 from the top left. */
export function toOutput(x: number, y: number, crop: Crop): [number, number] {
  return [(x - crop.x) / crop.width, (y - crop.y) / crop.height];
}
