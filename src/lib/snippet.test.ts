import { expect, it } from "vitest";
import { snippet } from "./snippet";

it("keeps a short text as it is", () => {
  expect(snippet("One sentence. Another one.", 160)).toBe(
    "One sentence. Another one.",
  );
});

it("stops at the last full sentence that fits", () => {
  expect(snippet("First one. Second one. Third is far too long.", 30)).toBe(
    "First one. Second one.",
  );
});

it("falls back to whole words when the first sentence is too long", () => {
  expect(snippet("Running a short-term rental means juggling", 25)).toBe(
    "Running a short-term…",
  );
});

it("doesn't leave a comma before the ellipsis", () => {
  expect(snippet("Bookings, guests, and everything", 18)).toBe(
    "Bookings, guests…",
  );
});

it("doesn't mistake the dot in a web address for the end of a sentence", () => {
  expect(snippet("metalab.com is the kind of site people like", 20)).toBe(
    "metalab.com is the…",
  );
});

it("turns line breaks into spaces", () => {
  expect(snippet("One.\n\nTwo.", 160)).toBe("One. Two.");
});
