import { describe, expect, it } from "vitest";
import { resolveApiBaseUrl } from "@/lib/apiBaseUrl";

describe("resolveApiBaseUrl", () => {
  it("talks to the local API in development", () => {
    expect(resolveApiBaseUrl(undefined, true)).toBe("http://localhost:4000");
    expect(resolveApiBaseUrl("http://localhost:5000", true)).toBe("http://localhost:5000");
  });

  it("uses the demo API on a deployed build with no real server", () => {
    expect(resolveApiBaseUrl(undefined, false)).toBeNull();
    expect(resolveApiBaseUrl("http://localhost:4000", false)).toBeNull();
    expect(resolveApiBaseUrl("http://127.0.0.1:4000", false)).toBeNull();
  });

  it("keeps a real address", () => {
    expect(resolveApiBaseUrl("https://api.example.com", false)).toBe("https://api.example.com");
  });
});
