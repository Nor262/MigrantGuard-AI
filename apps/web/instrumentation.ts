/** Runs once before the server takes requests. */
export async function register() {
  // Written this way so the edge build drops the import, and `pg` with it.
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    if (process.env.NODE_ENV === 'production') {
      // Without these, sessions end at each restart, data lives in memory and uploads are refused.
      const missing = ['SESSION_SECRET', 'DATABASE_URL', 'FILES_KEY'].filter((name) => !process.env[name]);
      if (missing.length) throw new Error(`Missing environment variables: ${missing.join(', ')}`);
    }
    const url = process.env.DATABASE_URL;
    if (!url) return;
    const { openDatabase } = await import('@/lib/db/postgres');
    await openDatabase(url);
  }
}
