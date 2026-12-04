// lib/curlew-store.ts — storage adapter over the site's database.
// REVIEW-WIRING: implement with the site's own db client (Prisma/Drizzle/
// SQL). Contract (see curlew/module/core.mjs): get / put / findByTokenHash.
// One table, see migration.sql. Records are stored as JSON; token_hash,
// kind, revoked and expires are mirrored to columns for lookups.

export const store = {
  get(id: string): any { throw new Error("REVIEW-WIRING: implement with site db"); },
  put(id: string, record: any): void { throw new Error("REVIEW-WIRING: implement with site db"); },
  findByTokenHash(hash: string): any { throw new Error("REVIEW-WIRING: implement with site db"); },
};
