"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  checkPassword,
  createSessionCookie,
  requireAdmin,
  SESSION_COOKIE_MAX_AGE_SECONDS,
  SESSION_COOKIE_NAME,
} from "@/lib/auth";
import type { CollectionKind } from "@/lib/collections";
import type { AboutContent, SiteLinks } from "@/lib/db/schema";
import { getCollection, type ProjectInput } from "@/services/projects";
import { updateAboutContent, updateSiteLinks } from "@/services/settings";

const FAILED_LOGIN_DELAY_MS = 750;

export async function login(
  _prevState: { error?: string } | undefined,
  formData: FormData,
): Promise<{ error?: string }> {
  const password = String(formData.get("password") ?? "");

  if (!checkPassword(password)) {
    // A fixed delay on every failed attempt — simple, stateless throttling
    // against brute-force guessing. This route is public (proxy.ts
    // exempts /admin/login), so it has no other rate limiting.
    await new Promise((resolve) => setTimeout(resolve, FAILED_LOGIN_DELAY_MS));
    return { error: "Incorrect password" };
  }

  const token = await createSessionCookie();
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: SESSION_COOKIE_MAX_AGE_SECONDS,
    path: "/",
  });

  redirect("/admin");
}

export async function logout(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
  redirect("/admin/login");
}

// Every page carries the content version it was built from, and any save
// raises it, so all of them are rebuilt (each on its next visit).
const revalidateSite = () => revalidatePath("/", "layout");

export async function saveProject(
  kind: CollectionKind,
  input: ProjectInput,
): Promise<{ id: string }> {
  await requireAdmin();
  const saved = await getCollection(kind).upsert(input);
  revalidateSite();
  return { id: saved.id };
}

export async function removeProject(
  kind: CollectionKind,
  id: string,
): Promise<void> {
  await requireAdmin();
  await getCollection(kind).remove(id);
  revalidateSite();
}

export async function saveProjectOrder(
  kind: CollectionKind,
  orderedIds: string[],
): Promise<void> {
  await requireAdmin();
  await getCollection(kind).reorder(orderedIds);
  revalidateSite();
}

export async function saveAbout(content: AboutContent): Promise<void> {
  await requireAdmin();
  await updateAboutContent(content);
  revalidateSite();
}

export async function saveSiteLinks(links: SiteLinks): Promise<void> {
  await requireAdmin();
  await updateSiteLinks(links);
  revalidateSite();
}
