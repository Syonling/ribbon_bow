import { parseDesign } from '../model/validate';
import type { Design } from '../model/types';

const CURRENT_KEY = 'ribbon-bow.current.v1';
const SAVED_KEY = 'ribbon-bow.saved.v1';

/** 抽象存储接口，便于测试时替换为内存实现 */
export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

function defaultStore(): KeyValueStore | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

function readJson(store: KeyValueStore | null, key: string): unknown {
  if (!store) return null;
  try {
    const raw = store.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeJson(store: KeyValueStore | null, key: string, value: unknown): boolean {
  if (!store) return false;
  try {
    store.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false; // 容量已满或隐私模式
  }
}

export function createDesignStorage(store: KeyValueStore | null = defaultStore()) {
  return {
    available: store !== null,

    /** 自动保存的“当前设计” */
    loadCurrent(): Design | null {
      const raw = readJson(store, CURRENT_KEY);
      if (!raw) return null;
      try {
        return parseDesign(raw).design;
      } catch {
        return null;
      }
    },
    saveCurrent(design: Design): boolean {
      return writeJson(store, CURRENT_KEY, design);
    },

    /** “我的设计”列表（按更新时间倒序） */
    listSaved(): Design[] {
      const raw = readJson(store, SAVED_KEY);
      if (!Array.isArray(raw)) return [];
      const out: Design[] = [];
      for (const item of raw) {
        try {
          out.push(parseDesign(item).design);
        } catch {
          /* 跳过损坏条目 */
        }
      }
      return out.sort((a, b) => b.updatedAt - a.updatedAt);
    },
    upsertSaved(design: Design): boolean {
      const list = this.listSaved().filter((d) => d.id !== design.id);
      return writeJson(store, SAVED_KEY, [design, ...list]);
    },
    deleteSaved(id: string): boolean {
      return writeJson(store, SAVED_KEY, this.listSaved().filter((d) => d.id !== id));
    },
  };
}

export type DesignStorage = ReturnType<typeof createDesignStorage>;
