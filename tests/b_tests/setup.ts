import { getTestDatabaseUrl } from "./helpers/env";

process.env.DATABASE_URL = getTestDatabaseUrl();
process.env.DIRECT_URL = process.env.DATABASE_URL;
process.env.NODE_ENV = "test";
process.env.BCRYPT_ROUNDS = "4";
process.env.JWT_SECRET = process.env.JWT_SECRET ?? "test-secret-key-for-ais001-only";
process.env.CORS_ORIGIN = "*";
