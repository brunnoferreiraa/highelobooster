import "server-only";

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

type PrismaPgPool = ConstructorParameters<typeof PrismaPg>[0];
type PoolSslConfig = false | { rejectUnauthorized: boolean };
type PgPoolOptions = {
  connectionString: string;
  max: number;
  ssl: PoolSslConfig;
  idleTimeoutMillis: number;
  connectionTimeoutMillis: number;
};

declare global {
  var __higheloPrisma: PrismaClient | undefined;
  var __higheloPgPool: PrismaPgPool | undefined;
}

export class DatabaseConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DatabaseConfigurationError";
  }
}

function getDatabaseUrl() {
  const value = process.env.DATABASE_URL?.trim();

  if (!value) {
    throw new DatabaseConfigurationError(
      "Configure DATABASE_URL para usar o backend com Prisma e PostgreSQL. Veja frontend/.env.example.",
    );
  }

  return value;
}

function getPoolMax() {
  const value = Number.parseInt(process.env.DATABASE_POOL_MAX ?? "", 10);

  if (!Number.isFinite(value) || value < 1) {
    return 10;
  }

  return Math.min(value, 20);
}

function getSslMode() {
  const value = process.env.DATABASE_SSL_MODE?.trim().toLowerCase();

  if (value === "disable" || value === "require" || value === "no-verify") {
    return value;
  }

  return process.env.NODE_ENV === "production" ? "require" : "disable";
}

function getSslConfig(): PoolSslConfig {
  const mode = getSslMode();

  if (mode === "disable") {
    return false;
  }

  if (mode === "no-verify") {
    return { rejectUnauthorized: false };
  }

  return { rejectUnauthorized: true };
}

function createPgPool(): PrismaPgPool {
  // PrismaPg expects the runtime pg pool, so we load it lazily only on the server.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { Pool } = require("pg") as {
    Pool: new (config: PgPoolOptions) => PrismaPgPool;
  };

  return new Pool({
    connectionString: getDatabaseUrl(),
    max: getPoolMax(),
    ssl: getSslConfig(),
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
  });
}

function getPgPool() {
  if (!globalThis.__higheloPgPool) {
    globalThis.__higheloPgPool = createPgPool();
  }

  return globalThis.__higheloPgPool;
}

function createPrismaClient() {
  return new PrismaClient({
    adapter: new PrismaPg(getPgPool()),
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });
}

export function getPrismaClient() {
  if (!globalThis.__higheloPrisma) {
    globalThis.__higheloPrisma = createPrismaClient();
  }

  return globalThis.__higheloPrisma;
}

export function isDatabaseConfigurationError(error: unknown): error is DatabaseConfigurationError {
  return error instanceof DatabaseConfigurationError;
}
