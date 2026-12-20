import { getShape } from '../shapes';
import { normalizeHex } from './color';
import { uid } from './id';
import { clampField, normalizeAngle } from './limits';
import { APP_ID, SCHEMA_VERSION, type Design, type Layer } from './types';

export class DesignFormatError extends Error {}

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const num = (v: unknown, fallback: number) => (typeof v === 'number' && Number.isFinite(v) ? v : fallback);
const str = (v: unknown, fallback: string, max = 60) =>
  typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : fallback;

function parseLayer(raw: unknown, warnings: string[]): Layer | null {
  if (!isObj(raw)) return null;
  const shapeId = typeof raw.shapeId === 'string' ? raw.shapeId : '';
  const shape = getShape(shapeId);
  if (!shape) {
    warnings.push(`已跳过未知素材「${shapeId || '?'}」`);
    return null;
  }
  return {
    id: typeof raw.id === 'string' && raw.id ? raw.id.slice(0, 40) : uid('l_'),
    shapeId,
    name: str(raw.name, shape.name, 40),
    color: (typeof raw.color === 'string' && normalizeHex(raw.color)) || '#e8507a',
    width: clampField('width', num(raw.width, shape.defaultSize.width)),
    height: clampField('height', num(raw.height, shape.defaultSize.height)),
    rotation: normalizeAngle(num(raw.rotation, 0)),
    x: clampField('x', num(raw.x, 0)),
    y: clampField('y', num(raw.y, 0)),
    flipX: raw.flipX === true,
    flipY: raw.flipY === true,
    lockRatio: raw.lockRatio !== false,
    visible: raw.visible !== false,
  };
}

/**
 * 校验并规范化任意来源（导入文件 / 本地存储 / 分享链接）的设计数据。
 * 接受 { app, version, design } 包装格式或直接的 design 对象。
 */
export function parseDesign(input: unknown): { design: Design; warnings: string[] } {
  const raw = isObj(input) && isObj(input.design) ? input.design : input;
  if (!isObj(raw) || !Array.isArray(raw.layers)) {
    throw new DesignFormatError('文件不是有效的蝴蝶结设计数据');
  }
  const warnings: string[] = [];
  const seen = new Set<string>();
  const layers: Layer[] = [];
  for (const item of raw.layers.slice(0, 200)) {
    const layer = parseLayer(item, warnings);
    if (!layer) continue;
    if (seen.has(layer.id)) layer.id = uid('l_');
    seen.add(layer.id);
    layers.push(layer);
  }
  const bg = raw.background === 'transparent' ? 'transparent' : (typeof raw.background === 'string' && normalizeHex(raw.background)) || '#ffffff';
  const now = Date.now();
  return {
    design: {
      id: typeof raw.id === 'string' && raw.id ? raw.id.slice(0, 40) : uid('d_'),
      name: str(raw.name, '未命名设计'),
      background: bg,
      layers,
      createdAt: num(raw.createdAt, now),
      updatedAt: num(raw.updatedAt, now),
    },
    warnings,
  };
}

export function toExportJson(design: Design): string {
  return JSON.stringify({ app: APP_ID, version: SCHEMA_VERSION, design }, null, 2);
}
