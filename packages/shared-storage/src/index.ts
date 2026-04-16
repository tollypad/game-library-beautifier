import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

export interface StorageAdapter<TValue> {
  get(key: string): Promise<TValue | null>;
  set(key: string, value: TValue): Promise<void>;
  delete(key: string): Promise<void>;
  keys(): Promise<string[]>;
}

export class MemoryStorageAdapter<TValue> implements StorageAdapter<TValue> {
  private readonly store = new Map<string, TValue>();

  async get(key: string): Promise<TValue | null> {
    return this.store.get(key) ?? null;
  }

  async set(key: string, value: TValue): Promise<void> {
    this.store.set(key, value);
  }

  async delete(key: string): Promise<void> {
    this.store.delete(key);
  }

  async keys(): Promise<string[]> {
    return [...this.store.keys()];
  }
}

export class JsonFileStorageAdapter<TValue> implements StorageAdapter<TValue> {
  constructor(private readonly filePath: string) {}

  async get(key: string): Promise<TValue | null> {
    const store = await this.readStore();
    return store[key] ?? null;
  }

  async set(key: string, value: TValue): Promise<void> {
    const store = await this.readStore();
    store[key] = value;
    await this.writeStore(store);
  }

  async delete(key: string): Promise<void> {
    const store = await this.readStore();
    delete store[key];
    await this.writeStore(store);
  }

  async keys(): Promise<string[]> {
    const store = await this.readStore();
    return Object.keys(store);
  }

  private async readStore(): Promise<Record<string, TValue>> {
    try {
      const content = await readFile(this.filePath, "utf8");
      return JSON.parse(content) as Record<string, TValue>;
    } catch (error: unknown) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === "ENOENT"
      ) {
        return {};
      }

      throw error;
    }
  }

  private async writeStore(store: Record<string, TValue>): Promise<void> {
    await mkdir(path.dirname(this.filePath), { recursive: true });
    await writeFile(this.filePath, JSON.stringify(store, null, 2), "utf8");
  }
}

export function buildVersionedStorageKey(namespace: string, version: number, key: string): string {
  return `${namespace}:v${version}:${key}`;
}
