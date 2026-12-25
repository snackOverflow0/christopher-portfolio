# Models

Both files are Google MediaPipe models, unchanged, under the Apache License 2.0.

| File | Used for | Official source | SHA-256 |
|---|---|---|---|
| `face_landmarker.task` | 478 face points, head pose, 52 expressions | https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task | `64184e229b263107bc2b804c6625db1341ff2bb731874b0bcc2fe6544e0bc9ff` |
| `selfie_segmenter_landscape.tflite` | Separating people from the background | https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter_landscape/float16/1/selfie_segmenter_landscape.tflite | `490e9ea734313e0de10fa0cd9e3c6133e36ea4db2b7a49bde9ef019f72796b8e` |

They are served from the app itself, so no camera picture and no visitor address goes to another
company. The hand model (7.8 MB) is only downloaded when someone picks a hand effect, from
https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task
