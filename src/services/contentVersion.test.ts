import { sql } from "drizzle-orm";
import { afterEach, expect, it } from "vitest";
import { db } from "@/lib/db/client";
import { getContentVersion } from "./contentVersion";

const SLUG = "content-version-test";

afterEach(async () => {
  await db.execute(sql`delete from projects where slug = ${SLUG}`);
  await db.execute(sql`delete from experiments where slug = ${SLUG}`);
  await db.execute(sql`delete from site_settings where id = ${SLUG}`);
});

// Written as plain SQL on purpose: an edit made straight in the database has
// to count, not only the ones that go through the admin.
it.each([
  sql`insert into projects (slug, name, sort_order) values (${SLUG}, 'x', 0)`,
  sql`insert into experiments (slug, name, sort_order) values (${SLUG}, 'x', 0)`,
  sql`insert into site_settings (id, content) values (${SLUG}, '{}')`,
])("goes up when a row is added straight in the database (%#)", async (add) => {
  const before = await getContentVersion();
  await db.execute(add);
  expect(await getContentVersion()).toBeGreaterThan(before);
});

it("goes up on an edit and on a delete", async () => {
  await db.execute(
    sql`insert into projects (slug, name, sort_order) values (${SLUG}, 'x', 0)`,
  );
  const added = await getContentVersion();
  await db.execute(sql`update projects set name = 'y' where slug = ${SLUG}`);
  const edited = await getContentVersion();
  expect(edited).toBeGreaterThan(added);
  await db.execute(sql`delete from projects where slug = ${SLUG}`);
  expect(await getContentVersion()).toBeGreaterThan(edited);
});
