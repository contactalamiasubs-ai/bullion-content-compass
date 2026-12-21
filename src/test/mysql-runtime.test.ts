import { afterEach, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ createPool: vi.fn(), createConnection: vi.fn() }));
vi.mock("mysql2/promise", () => ({ default: { createPool: mocks.createPool, createConnection: mocks.createConnection } }));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
  vi.clearAllMocks();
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
