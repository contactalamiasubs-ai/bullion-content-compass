import { afterEach, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ createPool: vi.fn(), createConnection: vi.fn() }));
vi.mock("mysql2/promise", () => ({ default: { createPool: mocks.createPool, createConnection: mocks.createConnection } }));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
  vi.clearAllMocks();
  delete (globalThis as { __siteMysql?: unknown }).__siteMysql;
});

it("reads rows and writes through static parsers when code generation is forbidden", async () => {
  vi.stubEnv("MYSQL_HOST", "localhost");
  vi.stubEnv("MYSQL_USER", "runtime-test");
  vi.stubEnv("MYSQL_PASSWORD", "test-only");
  vi.stubEnv("MYSQL_DATABASE", "runtime-test");
  mocks.createPool.mockImplementation((options: { disableEval?: boolean }) => ({
    getConnection: async () => ({
      release: vi.fn(),
      query: vi.fn(async (query: string) => {
        if (!options.disableEval) {
          throw new EvalError("Code generation from strings disallowed for this context");
        }
        return [query.startsWith("SELECT") ? [{ id: 1, gold_usd: 3776.7 }] : { affectedRows: 1 }];
      }),
    }),
  }));
  const { sql, exec } = await import("@/lib/mysql.server");
  await expect(sql("SELECT id, gold_usd FROM site_settings")).resolves.toEqual([{ id: 1, gold_usd: 3776.7 }]);
  await expect(exec("UPDATE site_settings SET gold_usd = ?", [3776.7])).resolves.toEqual({ affectedRows: 1 });
  expect(mocks.createPool).toHaveBeenCalledWith(expect.objectContaining({ disableEval: true }));
});

it("opens and closes its own connection per query on the hosted runtime instead of sharing a pool", async () => {
  vi.stubEnv("MYSQL_HOST", "localhost");
  vi.stubEnv("MYSQL_USER", "runtime-test");
  vi.stubEnv("MYSQL_PASSWORD", "test-only");
  vi.stubEnv("MYSQL_DATABASE", "runtime-test");
  vi.stubGlobal("navigator", { userAgent: "Cloudflare-Workers" });
  const end = vi.fn(async () => {});
  mocks.createConnection.mockImplementation(async () => ({ end, destroy: vi.fn(), query: vi.fn(async () => [[{ id: 1 }]]) }));
  const { sql, sqlBatch } = await import("@/lib/mysql.server");
  await sql("SELECT 1");
  await sql("SELECT 1");
  await expect(sqlBatch(["SELECT 1", "SELECT 2"])).resolves.toHaveLength(2);
  expect(mocks.createPool).not.toHaveBeenCalled();
  expect(mocks.createConnection).toHaveBeenCalledTimes(3);
  expect(end).toHaveBeenCalledTimes(3);
  vi.unstubAllGlobals();
});

it("reuses a repeated public read on the hosted runtime so visitors do not exhaust the hourly connection allowance", async () => {
  vi.stubEnv("MYSQL_HOST", "localhost");
  vi.stubEnv("MYSQL_USER", "runtime-test");
  vi.stubEnv("MYSQL_PASSWORD", "test-only");
  vi.stubEnv("MYSQL_DATABASE", "runtime-test");
  vi.stubGlobal("navigator", { userAgent: "Cloudflare-Workers" });
  mocks.createConnection.mockImplementation(async () => ({ end: vi.fn(async () => {}), destroy: vi.fn(), query: vi.fn(async () => [[{ id: 1 }]]) }));
  const { sql, exec, publicRead } = await import("@/lib/mysql.server");
  for (let i = 0; i < 5; i++) await expect(publicRead("products", () => sql("SELECT 1"))).resolves.toEqual([{ id: 1 }]);
  expect(mocks.createConnection).toHaveBeenCalledTimes(1);
  // A saved change drops the kept reads so the next visitor sees it.
  await exec("UPDATE products SET active = 1");
  await publicRead("products", () => sql("SELECT 1"));
  expect(mocks.createConnection).toHaveBeenCalledTimes(3);
  vi.unstubAllGlobals();
});

it("names the missing database settings without their values and defaults the host on Node", async () => {
  vi.stubEnv("MYSQL_HOST", "");
  vi.stubEnv("MYSQL_USER", "runtime-test");
  vi.stubEnv("MYSQL_PASSWORD", "");
  vi.stubEnv("MYSQL_DATABASE", "");
  const { sql } = await import("@/lib/mysql.server");
  await expect(sql("SELECT 1")).rejects.toThrow("ينقص MYSQL_PASSWORD و MYSQL_DATABASE في");
  expect(mocks.createPool).not.toHaveBeenCalled();
});

it("accepts the database name saved under a common alias or with stray spaces", async () => {
  vi.stubEnv("MYSQL_HOST", "localhost");
  vi.stubEnv("MYSQL_USER", "runtime-test");
  vi.stubEnv("MYSQL_PASSWORD", "test-only");
  vi.stubEnv("MYSQL_DATABASE", "");
  vi.stubEnv("db_name ", " alias-db ");
  mocks.createPool.mockReturnValue({});
  const { getPool } = await import("@/lib/mysql.server");
  await getPool();
  expect(mocks.createPool).toHaveBeenCalledWith(expect.objectContaining({ database: "alias-db" }));
});

it("names the missing setting and the related names that did arrive", async () => {
  vi.stubEnv("MYSQL_HOST", "localhost");
  vi.stubEnv("MYSQL_USER", "runtime-test");
  vi.stubEnv("MYSQL_PASSWORD", "test-only");
  vi.stubEnv("MYSQL_DATABASE", "");
  vi.stubEnv("MYSQL_DATABSE", "typo-db");
  mocks.createConnection.mockResolvedValue({ query: async () => [[{ Database: "one" }, { Database: "two" }]], end: async () => undefined });
  const { getPool } = await import("@/lib/mysql.server");
  const failure = getPool();
  await expect(failure).rejects.toThrow(/ينقص MYSQL_DATABASE/);
  await expect(failure).rejects.toThrow(/\[MYSQL_DATABSE\]/);
  await expect(failure).rejects.not.toThrow(/typo-db|test-only/);
});

it("uses the account's only database when the host saved no database name", async () => {
  vi.stubEnv("MYSQL_HOST", "localhost");
  vi.stubEnv("MYSQL_USER", "runtime-test");
  vi.stubEnv("MYSQL_PASSWORD", "test-only");
  vi.stubEnv("MYSQL_DATABASE", "");
  const end = vi.fn(async () => undefined);
  mocks.createConnection.mockResolvedValue({ query: async () => [[{ Database: "information_schema" }, { Database: "site-db" }]], end });
  mocks.createPool.mockReturnValue({});
  const { getPool } = await import("@/lib/mysql.server");
  await getPool();
  expect(mocks.createPool).toHaveBeenCalledWith(expect.objectContaining({ database: "site-db" }));
  expect(mocks.createConnection).toHaveBeenCalledTimes(1);
  expect(end).toHaveBeenCalledTimes(1);
});

it("serves the last good public read when the database refuses a connection, and fails when there is none", async () => {
  const { publicRead } = await import("@/lib/mysql.server");
  const refused = async () => { throw new Error("max_connections_per_hour"); };
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  await expect(publicRead("home", refused)).rejects.toThrow("max_connections_per_hour");
  await expect(publicRead("home", async () => [{ id: 1 }])).resolves.toEqual([{ id: 1 }]);
  await expect(publicRead("home", refused)).resolves.toEqual([{ id: 1 }]);
  // Fresh data replaces the kept copy as soon as the database answers again.
  await expect(publicRead("home", async () => [{ id: 2 }])).resolves.toEqual([{ id: 2 }]);
  await expect(publicRead("other", refused)).rejects.toThrow("max_connections_per_hour");
});
