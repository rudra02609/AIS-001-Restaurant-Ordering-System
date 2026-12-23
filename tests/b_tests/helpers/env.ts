import "dotenv/config";

export function getTestDatabaseUrl(): string {
  if (process.env.TEST_DATABASE_URL) return process.env.TEST_DATABASE_URL;
  const base = process.env.DATABASE_URL;
  if (!base) throw new Error("DATABASE_URL or TEST_DATABASE_URL is required to run tests");
  const url = new URL(base);
  const database = url.pathname.replace(/^\//, "");
  url.pathname = `/${database}_test`;
  return url.toString();
}
