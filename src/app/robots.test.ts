import { afterEach, expect, it, vi } from "vitest";
import robots from "@/app/robots";

afterEach(() => vi.unstubAllEnvs());

it("opens the live site to search engines, except the admin", () => {
  vi.stubEnv("VERCEL_ENV", "production");
  expect(robots().rules).toEqual({
    userAgent: "*",
    allow: "/",
    disallow: "/admin",
  });
});

it.each(["preview", "development", ""])(
  "blocks everything when VERCEL_ENV is %j",
  (env) => {
    vi.stubEnv("VERCEL_ENV", env);
    expect(robots().rules).toEqual({ userAgent: "*", disallow: "/" });
  },
);
