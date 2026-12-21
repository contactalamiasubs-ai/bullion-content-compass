import dns from "node:dns/promises";
import mysql from "mysql2/promise";
import { SITE_TABLES, type SiteTable } from "./site-schema";

// The pool lives on globalThis so dev rebuilds reuse it: Hostinger allows only 500 new connections per hour.
const shared = globalThis as typeof globalThis & { __siteMysql?: { pool: mysql.Pool; host: string } };

// Lovable's hosted runtime forbids reusing a socket across requests, so a shared pool
// breaks there; Hostinger (Node) keeps the pool.
const perRequest = typeof navigator !== "undefined" && navigator.userAgent === "Cloudflare-Workers";

// On Hostinger the database sits beside the site, so the host may be left unset there.
const siteHost = () => setting(["MYSQL_HOST", "DB_HOST"]) || (perRequest ? undefined : "localhost");

// Host panels often save a name with stray spaces, another case or a common alias.
function setting(names: string[]) {
  for (const name of names) {
    const exact = process.env[name]?.trim();
    if (exact) return exact;
  }
  for (const [key, value] of Object.entries(process.env)) {
    if (names.includes(key.trim().toUpperCase()) && value?.trim()) return value.trim();
  }
  return undefined;
}

const SYSTEM_DATABASES = ["information_schema", "performance_schema", "mysql", "sys"];
let discovered: Promise<string | undefined> | undefined;

// Asked once per process, so it costs a single connection of the hourly allowance.
function onlyDatabase(host: string, user: string, password: string) {
  discovered ??= (async () => {
    const connection = await mysql.createConnection({ host, user, password, port: Number(process.env["MYSQL_PORT"] ?? 3306), disableEval: true });
    try {
      const [rows] = await connection.query("SHOW DATABASES");
      const names = (rows as Record<string, string>[]).map((row) => Object.values(row)[0])
        .filter((name): name is string => !!name && !SYSTEM_DATABASES.includes(name));
      return names.length === 1 ? names[0] : undefined;
    } finally {
      await connection.end().catch(() => undefined);
    }
  })().catch((error) => { discovered = undefined; throw error; });
  return discovered;
}

async function options() {
  const host = siteHost();
  const user = setting(["MYSQL_USER", "MYSQL_USERNAME", "DB_USER", "DB_USERNAME"]);
  const password = setting(["MYSQL_PASSWORD", "MYSQL_PASS", "DB_PASSWORD", "DB_PASS"]);
  let database = setting(["MYSQL_DATABASE", "MYSQL_DB", "MYSQL_NAME", "MYSQL_DATABASE_NAME", "DB_DATABASE", "DB_NAME", "DATABASE_NAME"]);
  // A host that saved the account but not the database name: use the account's only database.
  if (!database && host && user && password) database = await onlyDatabase(host, user, password);
  // Name the missing settings (never their values) so the host's log shows what to add.
  const missing = Object.entries({ MYSQL_HOST: host, MYSQL_USER: user, MYSQL_PASSWORD: password, MYSQL_DATABASE: database })
    .filter(([, value]) => !value).map(([name]) => name);
  if (!host || !user || !password || !database) {
    // List the related names that did arrive (names only) so a misspelt one is visible.
    const seen = Object.keys(process.env).filter((key) => /^\s*(MYSQL|DB_|DATABASE)/i.test(key)).map((key) => `[${key}]`);
    throw new Error(`قاعدة بيانات الموقع غير مهيأة: ينقص ${missing.join(" و ")} في متغيرات البيئة على الاستضافة. الأسماء الموجودة: ${seen.join(" ") || "لا شيء"}`);
  }
  // Remote access is allowed by IPv4 address, so connect over IPv4 when available.
  const ip = host === "localhost" ? host : ((await dns.resolve4(host).catch(() => [host]))[0] ?? host);
  return {
    key: host,
    config: {
      host: ip, user, password, database, port: Number(process.env["MYSQL_PORT"] ?? 3306),
      // Use static row parsers: the hosted runtime forbids eval/new Function.
      disableEval: true,
      dateStrings: true, timezone: "Z", decimalNumbers: true, charset: "utf8mb4",
    },
  };
}

export async function getPool() {
  const host = siteHost();
  const kept = shared.__siteMysql;
  if (kept && host && kept.host === host) return kept.pool;
  const { key, config } = await options();
  const pool = mysql.createPool({ ...config, connectionLimit: 5, enableKeepAlive: true });
  shared.__siteMysql = { pool, host: key };
  return pool;
}

// Public reads keep their last finished value (bounded). Where every call opens a connection it is
// reused briefly so visitors do not exhaust the hourly allowance; everywhere it is served again when
// the database refuses or drops the connection, so an outage does not blank the public pages.
const PUBLIC_TTL_MS = 120_000;
const STALE_LIMIT_MS = 24 * 60 * 60 * 1000;
const publicCache = new Map<string, { at: number; saved: number; value: unknown }>();

/** Public, visitor-independent read: never use it for per-visitor or dashboard data. */
export async function publicRead<T>(key: string, load: () => Promise<T>): Promise<T> {
  const hit = publicCache.get(key);
  if (perRequest && hit && Date.now() - hit.at < PUBLIC_TTL_MS) return hit.value as T;
  try {
    const value = await load();
    if (publicCache.size >= 60 && !hit) publicCache.clear();
    publicCache.set(key, { at: Date.now(), saved: Date.now(), value });
    return value;
  } catch (error) {
    if (hit && Date.now() - hit.saved < STALE_LIMIT_MS) {
      console.error("قاعدة بيانات الموقع لا تستجيب؛ تُعرض آخر نسخة محفوظة:", error instanceof Error ? error.message : error);
      return hit.value as T;
    }
    throw error;
  }
}

/** Runs work on one connection: pooled on Node, opened and closed inside the request elsewhere. */
export async function withConnection<T>(work: (conn: mysql.Connection) => Promise<T>): Promise<T> {
  if (!perRequest) {
    const conn = await (await getPool()).getConnection();
    try { return await work(conn); } finally { conn.release(); }
  }
  const conn = await mysql.createConnection((await options()).config);
  try { return await work(conn); } finally { await conn.end().catch(() => conn.destroy()); }
}

export async function sql<T = Record<string, unknown>>(query: string, params: unknown[] = []) {
  const [rows] = await withConnection((conn) => conn.query(query, params));
  return rows as T[];
}

/** Several reads over a single connection, in order. */
export async function sqlBatch(queries: string[]) {
  return withConnection(async (conn) => {
    const out: Record<string, unknown>[][] = [];
    for (const query of queries) out.push((await conn.query(query))[0] as Record<string, unknown>[]);
    return out;
  });
}

export async function exec(query: string, params: unknown[] = []) {
  // Force the next public read to be fresh, but keep the values as an outage fallback.
  for (const entry of publicCache.values()) entry.at = 0;
  const [res] = await withConnection((conn) => conn.query(query, params));
  return res as mysql.ResultSetHeader;
}

const id = (name: string) => "`" + name.replace(/`/g, "") + "`";
export const ident = id;

function toIso(v: unknown) {
  if (typeof v !== "string") return v;
  return /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(v) ? v.replace(" ", "T") + (v.endsWith("Z") ? "" : "Z") : v;
}

/** Converts MySQL values back to the shapes the app used before (booleans, ISO timestamps). */
export function normalize(table: SiteTable, row: Record<string, unknown>) {
  const def = SITE_TABLES[table];
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(row)) {
    if (def.booleans?.includes(k)) out[k] = v === null ? null : Boolean(Number(v));
    else if (k === "created_at" || k === "updated_at" || k === "publish_at") out[k] = toIso(v);
    else out[k] = v;
  }
  return out;
}

/** Converts app values to MySQL values. */
export function toDb(value: unknown) {
  if (typeof value === "boolean") return value ? 1 : 0;
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(value)) return value.replace("T", " ").replace(/Z$|[+-]\d{2}:?\d{2}$/, "").slice(0, 23);
  if (value !== null && typeof value === "object") return JSON.stringify(value);
  return value;
}

export function nowDb() {
  return new Date().toISOString().replace("T", " ").replace("Z", "").slice(0, 23);
}
