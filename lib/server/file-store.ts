import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const dataDir = path.join(process.cwd(), "data");

async function resolveDataFile(filename: string) {
  await mkdir(dataDir, { recursive: true });
  return path.join(dataDir, filename);
}

export async function readJsonFile<T>(filename: string, fallback: T): Promise<T> {
  const filePath = await resolveDataFile(filename);

  try {
    const raw = await readFile(filePath, "utf8");
    return JSON.parse(raw) as T;
  } catch (error) {
    const fileError = error as NodeJS.ErrnoException;

    if (fileError.code === "ENOENT") {
      await writeJsonFile(filename, fallback);
      return fallback;
    }

    throw error;
  }
}

export async function writeJsonFile<T>(filename: string, data: T) {
  const filePath = await resolveDataFile(filename);
  await writeFile(filePath, JSON.stringify(data, null, 2), "utf8");
}

