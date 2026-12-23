import "server-only";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { env } from "@/lib/env";

// One interface for files; local disk now, Vercel Blob in the services phase.
export type Storage = {
  put(key: string, body: Buffer, contentType: string): Promise<void>;
  get(key: string): Promise<Buffer | null>;
  delete(key: string): Promise<void>;
  url(key: string): string;
};

export const STORAGE_KEY = /^[0-9a-f-]{36}\/[0-9a-f-]{36}\.webp$/;
// Site icons cached by Ruka, keyed by a hash of the hostname.
export const FAVICON_KEY = /^favicons\/[0-9a-f]{64}\.(png|none)$/;
const VALID = (key: string) => STORAGE_KEY.test(key) || FAVICON_KEY.test(key);

function localPath(key: string) {
  if (!VALID(key)) throw new Error("Invalid storage key");
  return path.join(path.resolve(env.LOCAL_STORAGE_DIR), key);
}

const local: Storage = {
  async put(key, body) {
    const file = localPath(key);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, body);
  },
  async get(key) {
    if (!VALID(key)) return null;
    return readFile(localPath(key)).catch(() => null);
  },
  async delete(key) {
    await rm(localPath(key), { force: true });
  },
  url: (key) => `/api/files/${key}`,
};

export const storage: Storage = local;
