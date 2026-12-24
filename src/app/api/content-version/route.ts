import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getContentVersion } from "@/services/contentVersion";

const REBUILD_INTERVAL_MS = 5000;
let lastRebuild = { version: -1, at: 0 };

/**
 * Asked by open pages (see LiveContent) with the version they show. When that
 * is behind the database, every page is marked for rebuilding, so the refresh
 * that follows gets the new content.
 */
export async function GET(request: Request): Promise<NextResponse> {
  const param = new URL(request.url).searchParams.get("seen") ?? "";
  const seen = Number(param);
  if (!/^\d+$/.test(param) || !Number.isSafeInteger(seen)) {
    return NextResponse.json({ error: "invalid version" }, { status: 400 });
  }

  const version = await getContentVersion();
  // Outdated visitors arrive in bursts, and one rebuild serves them all.
  const justRebuilt =
    lastRebuild.version === version &&
    Date.now() - lastRebuild.at < REBUILD_INTERVAL_MS;
  if (seen !== version && !justRebuilt) {
    revalidatePath("/", "layout");
    lastRebuild = { version, at: Date.now() };
  }

  return NextResponse.json(
    { version },
    // Shared by all visitors for a moment: many open tabs, one query.
    { headers: { "Cache-Control": "public, max-age=0, s-maxage=3" } },
  );
}
