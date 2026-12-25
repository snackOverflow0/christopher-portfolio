import type { PerspectiveCamera } from "three";
import type { Crop, Size } from "./framing";

/**
 * Points the 3D camera so its picture matches the visible part of the real camera picture.
 * The order matters: setViewOffset changes the camera's shape to that of the numbers it is given,
 * so the real shape has to be set after it.
 */
export function aimCamera(camera: PerspectiveCamera, picture: Size, crop: Crop) {
  const [w, h] = [picture.width, picture.height];
  camera.setViewOffset(w, h, crop.x * w, crop.y * h, crop.width * w, crop.height * h);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
