import { Prisma } from "@prisma/client";
import { createHash, randomBytes, randomUUID, scryptSync, timingSafeEqual } from "node:crypto";
import { isAdminEmail } from "./access";
import { getPrismaClient } from "./db";

export const SESSION_COOKIE_NAME = "highelo_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

type UserRow = {
  id: string;
  name: string;
  email: string;
  game: string;
  createdAt: Date;
};

export type PublicUser = {
  id: string;
  name: string;
  email: string;
  game: string;
  createdAt: string;
  isAdmin: boolean;
};

type RegisterInput = {
  name: string;
  email: string;
  game: string;
  password: string;
};

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function hashPassword(password: string, salt = randomBytes(16).toString("hex")) {
  const derived = scryptSync(password, salt, 64).toString("hex");
  return {
    salt,
    hash: derived,
  };
}

function verifyPassword(password: string, salt: string, hash: string) {
  const derived = scryptSync(password, salt, 64);
  const stored = Buffer.from(hash, "hex");
  return stored.length === derived.length && timingSafeEqual(stored, derived);
}

function hashSessionToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

function toPublicUser(user: UserRow): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    game: user.game,
    createdAt: user.createdAt.toISOString(),
    isAdmin: isAdminEmail(user.email),
  };
}

async function purgeExpiredSessions() {
  await getPrismaClient().session.deleteMany({
    where: {
      expiresAt: {
        lte: new Date(),
      },
    },
  });
}

export function getSessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "strict" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
    priority: "high" as const,
  };
}

export async function registerUser(input: RegisterInput) {
  const passwordData = hashPassword(input.password);

  try {
    const user = await getPrismaClient().user.create({
      data: {
        id: randomUUID(),
        name: input.name.trim(),
        email: normalizeEmail(input.email),
        game: input.game.trim(),
        passwordHash: passwordData.hash,
        passwordSalt: passwordData.salt,
      },
      select: {
        id: true,
        name: true,
        email: true,
        game: true,
        createdAt: true,
      },
    });

    return toPublicUser(user);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      throw new Error("Ja existe uma conta cadastrada com este e-mail.");
    }

    throw error;
  }
}

export async function authenticateUser(email: string, password: string) {
  const user = await getPrismaClient().user.findUnique({
    where: {
      email: normalizeEmail(email),
    },
    select: {
      id: true,
      name: true,
      email: true,
      game: true,
      passwordHash: true,
      passwordSalt: true,
      createdAt: true,
    },
  });

  if (!user || !verifyPassword(password, user.passwordSalt, user.passwordHash)) {
    throw new Error("E-mail ou senha invalidos.");
  }

  return toPublicUser(user);
}

export async function createSession(userId: string) {
  await purgeExpiredSessions();

  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_MAX_AGE_SECONDS * 1000);

  await getPrismaClient().session.create({
    data: {
      tokenHash: hashSessionToken(token),
      userId,
      expiresAt,
    },
  });

  return token;
}

export async function getUserBySessionToken(token: string) {
  await purgeExpiredSessions();

  const session = await getPrismaClient().session.findFirst({
    where: {
      tokenHash: hashSessionToken(token),
      expiresAt: {
        gt: new Date(),
      },
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          game: true,
          createdAt: true,
        },
      },
    },
  });

  return session?.user ? toPublicUser(session.user) : null;
}

export async function deleteSession(token: string) {
  await getPrismaClient().session.deleteMany({
    where: {
      tokenHash: hashSessionToken(token),
    },
  });
}
