/**
 * Search engines may index only the live site. Previews, local runs and copies
 * hosted elsewhere stay hidden, so they never compete with it in results.
 * Vercel sets VERCEL_ENV to "production" for production deployments only.
 */
export const isIndexable = () => process.env.VERCEL_ENV === "production";
