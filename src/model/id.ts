/** 生成唯一 id；非安全上下文（如局域网 http）下 crypto.randomUUID 不可用，退回随机串。 */
export function uid(prefix = ''): string {
  const c = globalThis.crypto as Crypto | undefined;
  const raw =
    c && typeof c.randomUUID === 'function'
      ? c.randomUUID().replace(/-/g, '').slice(0, 12)
      : Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  return prefix + raw;
}
