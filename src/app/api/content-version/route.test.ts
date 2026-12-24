import { beforeEach, expect, it, vi } from "vitest";

// Rebuilding pages only exists inside a running Next server.
const revalidatePath = vi.hoisted(() => vi.fn());
vi.mock("next/cache", () => ({ revalidatePath }));
// A fixed version: other test files write to the same database meanwhile. The
// real one is covered in contentVersion.test.ts.
const current = 7;
vi.mock("@/services/contentVersion", () => ({
  getContentVersion: async () => 7,
}));

const load = async () => {
  vi.resetModules();
  return (await import("./route")).GET;
};
const ask = (seen: string) =>
  new Request(`http://localhost/api/content-version${seen}`);

beforeEach(() => revalidatePath.mockClear());

it("returns the current version and rebuilds nothing for an up-to-date page", async () => {
  const response = await (await load())(ask(`?seen=${current}`));
  expect(await response.json()).toEqual({ version: current });
  expect(revalidatePath).not.toHaveBeenCalled();
});

it("rebuilds the site when the page is behind", async () => {
  const response = await (await load())(ask(`?seen=${current - 1}`));
  expect(await response.json()).toEqual({ version: current });
  expect(revalidatePath).toHaveBeenCalledWith("/", "layout");
});

it("rebuilds once for a burst of outdated visitors", async () => {
  const GET = await load();
  for (let i = 0; i < 5; i++) await GET(ask(`?seen=${current - 1}`));
  expect(revalidatePath).toHaveBeenCalledTimes(1);
});

it.each([
  "",
  "?seen=",
  "?seen=abc",
  "?seen=-1",
  "?seen=1.5",
  "?seen=99999999999999999999",
])("refuses %j", async (query) => {
  const response = await (await load())(ask(query));
  expect(response.status).toBe(400);
  expect(revalidatePath).not.toHaveBeenCalled();
});
