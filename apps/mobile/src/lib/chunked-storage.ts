// Keychain and Keystore entries are small (iOS warns above 2048 bytes), and a
// Supabase session is larger. This splits each value across numbered entries:
// `key` holds "chunks:N", and `key.0` … `key.N-1` hold the pieces.

export type KeyValue = {
  get(key: string): Promise<string | null>;
  set(key: string, value: string): Promise<void>;
  remove(key: string): Promise<void>;
};

export type AsyncStorageLike = {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
};

const head = /^chunks:(\d+)$/;

export function chunkedStorage(kv: KeyValue, size = 1024): AsyncStorageLike {
  const count = async (key: string) => {
    const h = await kv.get(key);
    const m = h === null ? null : head.exec(h);
    return m ? Number(m[1]) : null;
  };
  const piece = (key: string, i: number) => `${key}.${i}`;

  async function removeItem(key: string) {
    const n = await count(key);
    await kv.remove(key);
    if (n !== null) await Promise.all(Array.from({ length: n }, (_, i) => kv.remove(piece(key, i))));
  }

  return {
    async getItem(key) {
      const n = await count(key);
      if (n === null) return null;
      const parts = await Promise.all(Array.from({ length: n }, (_, i) => kv.get(piece(key, i))));
      // A half-written value is no value: better signed out than a broken session.
      return parts.some((p) => p === null) ? null : parts.join("");
    },
    async setItem(key, value) {
      await removeItem(key);
      const n = Math.ceil(value.length / size);
      for (let i = 0; i < n; i++) await kv.set(piece(key, i), value.slice(i * size, (i + 1) * size));
      await kv.set(key, `chunks:${n}`);
    },
    removeItem,
  };
}
