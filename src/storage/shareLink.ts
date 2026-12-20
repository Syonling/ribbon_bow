import { getShape } from '../shapes';
import { parseDesign } from '../model/validate';
import type { Design } from '../model/types';

/**
 * 分享链接编码：把设计压缩为紧凑数组 → JSON → (deflate-raw 压缩) → base64url，
 * 放在 URL hash 中（#d=...），不会发送到服务器。
 * 前缀 'z' 表示已压缩，'j' 表示未压缩（浏览器不支持 CompressionStream 时）。
 */

const FLAG_FLIP_X = 1;
const FLAG_FLIP_Y = 2;
const FLAG_LOCK = 4;
const FLAG_HIDDEN = 8;

type CompactLayer = [string, string, number, number, number, number, number, number, string?];
interface CompactDesign {
  v: 1;
  n: string;
  b: string;
  l: CompactLayer[];
}

const r1 = (n: number) => Math.round(n * 10) / 10;

export function toCompact(design: Design): CompactDesign {
  return {
    v: 1,
    n: design.name,
    b: design.background === 'transparent' ? 't' : design.background.replace('#', ''),
    l: design.layers.map((l) => {
      const flags =
        (l.flipX ? FLAG_FLIP_X : 0) | (l.flipY ? FLAG_FLIP_Y : 0) | (l.lockRatio ? FLAG_LOCK : 0) | (l.visible ? 0 : FLAG_HIDDEN);
      const row: CompactLayer = [l.shapeId, l.color.replace('#', ''), r1(l.width), r1(l.height), r1(l.rotation), r1(l.x), r1(l.y), flags];
      if (l.name !== getShape(l.shapeId)?.name) row.push(l.name);
      return row;
    }),
  };
}

export function fromCompact(data: unknown): Design {
  const c = data as Partial<CompactDesign>;
  if (!c || c.v !== 1 || !Array.isArray(c.l)) throw new Error('分享链接格式无效');
  return parseDesign({
    name: c.n,
    background: c.b === 't' ? 'transparent' : `#${c.b}`,
    layers: c.l.map((row) => {
      const [shapeId, color, width, height, rotation, x, y, flags = 0, name] = Array.isArray(row) ? row : [];
      return {
        shapeId,
        color: `#${color}`,
        width,
        height,
        rotation,
        x,
        y,
        flipX: Boolean(flags & FLAG_FLIP_X),
        flipY: Boolean(flags & FLAG_FLIP_Y),
        lockRatio: Boolean(flags & FLAG_LOCK),
        visible: !(flags & FLAG_HIDDEN),
        name,
      };
    }),
  }).design;
}

function toBase64Url(bytes: Uint8Array): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(s: string): Uint8Array {
  const b64 = s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4);
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function pipe(bytes: Uint8Array, stream: CompressionStream | DecompressionStream): Promise<Uint8Array> {
  const out = new Blob([bytes as BlobPart]).stream().pipeThrough(stream);
  return new Uint8Array(await new Response(out).arrayBuffer());
}

const canCompress = () => typeof CompressionStream !== 'undefined' && typeof DecompressionStream !== 'undefined';

export async function encodeDesign(design: Design): Promise<string> {
  const json = new TextEncoder().encode(JSON.stringify(toCompact(design)));
  if (canCompress()) return 'z' + toBase64Url(await pipe(json, new CompressionStream('deflate-raw')));
  return 'j' + toBase64Url(json);
}

export async function decodeDesign(token: string): Promise<Design> {
  const kind = token[0];
  let bytes = fromBase64Url(token.slice(1));
  if (kind === 'z') {
    if (!canCompress()) throw new Error('当前浏览器不支持解压分享链接');
    bytes = await pipe(bytes, new DecompressionStream('deflate-raw'));
  } else if (kind !== 'j') {
    throw new Error('分享链接格式无效');
  }
  return fromCompact(JSON.parse(new TextDecoder().decode(bytes)));
}

export const SHARE_PARAM = 'd';

export async function buildShareUrl(design: Design, base: string): Promise<string> {
  const url = new URL(base);
  url.hash = `${SHARE_PARAM}=${await encodeDesign(design)}`;
  return url.toString();
}

/** 从 location.hash 读取分享参数，没有则返回 null */
export function readShareToken(hash: string): string | null {
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  return params.get(SHARE_PARAM);
}
