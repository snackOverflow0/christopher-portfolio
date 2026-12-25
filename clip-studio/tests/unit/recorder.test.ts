import { expect, test } from "vitest";
import { readProblem } from "../../src/media/camera";
import { fileEnding, plainType, recordingType } from "../../src/media/recorder";

test("records MP4 when it can, so clips play on every phone", () => {
  expect(recordingType(() => true)).toContain("video/mp4");
  expect(recordingType((t) => t.startsWith("video/webm"))).toContain("video/webm");
  expect(recordingType(() => false)).toBeNull();
});

test("storage gets the plain file type", () => {
  expect(plainType("video/mp4;codecs=avc1.42E01F,mp4a.40.2")).toBe("video/mp4");
  expect([fileEnding("video/mp4;codecs=x"), fileEnding("video/webm"), fileEnding("video/quicktime")]).toEqual(["mp4", "webm", "mov"]);
});

test("camera problems are told apart", () => {
  expect(["NotAllowedError", "NotFoundError", "NotReadableError", "Other"].map((name) => readProblem({ name }))).toEqual(["blocked", "none", "busy", "unknown"]);
  expect(readProblem(null)).toBe("unknown");
});
