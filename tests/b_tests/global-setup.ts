import { execSync } from "node:child_process";
import { getTestDatabaseUrl } from "./helpers/env";

export default function globalSetup() {
  const testDatabaseUrl = getTestDatabaseUrl();
  const env = {
    ...process.env,
    DATABASE_URL: testDatabaseUrl,
    DIRECT_URL: testDatabaseUrl,
    NODE_ENV: "test",
    BCRYPT_ROUNDS: "4",
  } as NodeJS.ProcessEnv;
  const options = { cwd: process.cwd(), env, stdio: "inherit" as const };
  execSync("npx prisma migrate deploy", options);
  execSync("npx tsx prisma/seed.ts", options);
}
