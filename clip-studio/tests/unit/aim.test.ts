import { PerspectiveCamera, Vector3 } from "three";
import { describe, expect, test } from "vitest";
import { aimCamera } from "../../src/ar/aim";
import { FaceState } from "../../src/ar/faceState";
import { coverCrop, toOutput } from "../../src/ar/framing";
import { CAMERA_FOV } from "../../src/ar/tracking";
import { faceFromPose } from "../../src/demo/knownPose";

const clip = { width: 720, height: 1280 };
const cameras = {
  "laptop 4:3": { width: 640, height: 480 }, "laptop 16:9": { width: 1280, height: 720 },
  "phone held up": { width: 720, height: 1280 }, "phone 3:4": { width: 480, height: 640 },
};

// The most important check for AR: a 3D point on the face must land on the same spot of the clip
// as the face point it came from, for every camera shape and zoom.
describe.each(Object.entries(cameras))("%s", (_, picture) => {
  test.each([1, 1.5, 2])("3D items line up with the face at zoom %s", (zoom) => {
    const pose = { yaw: 0.3, pitch: 0.1, roll: -0.2, x: 2, y: 1, z: -50, mouth: 0.4, blink: 0 };
    const face = new FaceState();
    face.update(faceFromPose(pose, picture.width / picture.height), picture, 1 / 30);
    const crop = coverCrop(picture, clip, zoom);
    const camera = new PerspectiveCamera(CAMERA_FOV, 1, 1, 2000);
    aimCamera(camera, picture, crop);

    let worst = 0;
    for (let i = 0; i < 468; i++) {
      const p = new Vector3().fromArray(face.points, i * 3).project(camera);
      const [x, y] = toOutput(face.landmarks[i * 3], face.landmarks[i * 3 + 1], crop);
      worst = Math.max(worst, Math.abs((p.x + 1) / 2 - x) * clip.width, Math.abs((1 - p.y) / 2 - y) * clip.height);
    }
    expect(worst).toBeLessThan(1); // less than one pixel
  });
});
