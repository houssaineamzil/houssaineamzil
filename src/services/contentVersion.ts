import { cache } from "react";
import { db } from "@/lib/db/client";
import { contentVersion } from "@/lib/db/schema";

/**
 * Goes up on every change to the site's content. Whatever a page shows must be
 * read after this, never before: a change landing in between then leaves the
 * page marked older than it is (it updates once more) instead of newer (it
 * would never update).
 */
export const getContentVersion = cache(async (): Promise<number> => {
  const [row] = await db
    .select({ version: contentVersion.version })
    .from(contentVersion);
  return row?.version ?? 0;
});
