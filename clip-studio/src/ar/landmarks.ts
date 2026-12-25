// Names for the face points the effects use. Numbers are MediaPipe's own.
// "Left" and "right" are the person's own left and right.

export const POINT = {
  noseTip: 4,
  noseBridge: 168,
  noseBottom: 2,
  foreheadTop: 10,
  foreheadMid: 151,
  chin: 152,
  lipTop: 13,
  lipBottom: 14,
  mouthRight: 61,
  mouthLeft: 291,
  eyeRightOuter: 33,
  eyeRightInner: 133,
  eyeLeftInner: 362,
  eyeLeftOuter: 263,
  cheekRight: 50,
  cheekLeft: 280,
  jawRight: 172,
  jawLeft: 397,
  templeRight: 127,
  templeLeft: 356,
  irisRight: 468,
  irisLeft: 473,
} as const;

export const LIPS_OUTER = [61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291, 409, 270, 269, 267, 0, 37, 39, 40, 185];
export const LIPS_INNER = [78, 95, 88, 178, 87, 14, 317, 402, 318, 324, 308, 415, 310, 311, 312, 13, 82, 81, 80, 191];
export const EYE_RIGHT = [33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246];
export const EYE_LEFT = [263, 249, 390, 373, 374, 380, 381, 382, 362, 398, 384, 385, 386, 387, 388, 466];
export const BROW_RIGHT = [70, 63, 105, 66, 107, 55, 65, 52, 53, 46];
export const BROW_LEFT = [300, 293, 334, 296, 336, 285, 295, 282, 283, 276];

/** The outline of the face, going round from the top of the forehead. */
export const FACE_OVAL = [
  10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377,
  152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109,
];
