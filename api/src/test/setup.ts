import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, beforeEach } from "vitest";
import { migrateTestDb, resetTestDb } from "./testDb.js";

const testDir = mkdtempSync(path.join(tmpdir(), "umf-api-test-"));
const dbPath = path.join(testDir, "test.sqlite");

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-jwt-secret";
process.env.UMF_DB_PATH = dbPath;
process.env.UMF_UPLOAD_PATH = path.join(testDir, "uploads");
process.env.CORS_ALLOWED_ORIGINS = "";

beforeAll(async () => {
  const { db } = await import("../db/db.js");
  await migrateTestDb(db);
});

beforeEach(async () => {
  const { db } = await import("../db/db.js");
  await resetTestDb(db);
});

afterAll(async () => {
  const { db } = await import("../db/db.js");
  await db.destroy();
  rmSync(testDir, { recursive: true, force: true });
});
