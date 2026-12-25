import { expect, test } from "vitest";
import { checkSignUp, explainAuth } from "../../src/data/account";

const good = { username: "ana.cruz_1", email: "ana@example.com", password: "long enough", oldEnough: true };

test("a good form passes", () => expect(checkSignUp(good)).toEqual({}));

test("each problem is named", () => {
  expect(Object.keys(checkSignUp({ username: "Ana!", email: "ana", password: "123", oldEnough: false }))).toEqual(["username", "email", "password", "age"]);
});

test("sign-in errors say what to do", () => {
  expect(explainAuth(new Error("Invalid login credentials"))).toContain("do not match");
  expect(explainAuth(new Error("Failed to fetch"))).toContain("internet");
  expect(explainAuth({ message: "x", code: "over_email_send_rate_limit", status: 429 })).toContain("Wait");
  expect(explainAuth(new Error("something odd"))).toBe("That did not work. Please try again.");
});
