// npm run share:db: creates the dedicated sharing database server/prisma/share.db (migrated, seeded with
// demo content only) so the preview never runs on the development database. See docs/share-with-client.md.
// Never prints a password or hash: only the file path and row counts.

export const SHARE_DB_URL = 'file:./share.db';

export interface ShareDbRequest {
  /** server/.env.share */
  shareEnv: Record<string, string | undefined>;
  /** server/.env (the development settings) */
  devEnv: Record<string, string | undefined>;
  /** Does server/prisma/share.db already exist? */
  exists: boolean;
  /** --reset was passed */
  reset: boolean;
}

/** Reasons to refuse; empty when share:db may go ahead. Messages never contain a secret value. */
export function shareDbRefusals({ shareEnv, devEnv, exists, reset }: ShareDbRequest): string[] {
  const refusals: string[] = [];
  const password = shareEnv.ADMIN_PASSWORD ?? '';
  if (!shareEnv.ADMIN_EMAIL) refusals.push('ADMIN_EMAIL is missing from server/.env.share.');
  if (!password) refusals.push('ADMIN_PASSWORD is missing from server/.env.share.');
  else if (password.length < 12) refusals.push('ADMIN_PASSWORD in server/.env.share is shorter than 12 characters.');
  else if (devEnv.ADMIN_PASSWORD && password === devEnv.ADMIN_PASSWORD) {
    refusals.push('ADMIN_PASSWORD in server/.env.share is the development password from server/.env. Choose a different one.');
  }
  if (exists && !reset) refusals.push('server/prisma/share.db already exists. Pass --reset to delete it and create a fresh one (npm run share:db -- --reset).');
  return refusals;
}
