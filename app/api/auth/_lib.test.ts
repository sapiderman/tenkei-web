import { describe, expect, it } from "vitest";
import { isRateLimited } from "./_lib";

function requestFrom(ip: string): Request {
  return new Request("http://localhost/", {
    headers: { "cf-connecting-ip": ip },
  });
}

describe("isRateLimited", () => {
  it("a bucket evicted by a flood of distinct IPs starts fresh", () => {
    for (let i = 0; i < 10; i++) isRateLimited(requestFrom("first"), "flood");
    expect(isRateLimited(requestFrom("first"), "flood").limited).toBe(true);

    for (let i = 0; i < 10_000; i++) {
      isRateLimited(requestFrom(`flood-${i}`), "flood");
    }

    expect(isRateLimited(requestFrom("first"), "flood").limited).toBe(false);
  });
});
