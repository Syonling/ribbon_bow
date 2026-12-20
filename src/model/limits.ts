/**
 * 画布：400×400，原点 (0,0) 为蝴蝶结中心。
 * 由于垂带向下垂落，可视区域整体下移 50 单位，使蝴蝶结在画面中居中。
 */
export const CANVAS_SIZE = 400;
export const CANVAS_HALF = CANVAS_SIZE / 2;
export const VIEW = { x: -CANVAS_HALF, y: -150, size: CANVAS_SIZE } as const;
export const VIEW_BOX = `${VIEW.x} ${VIEW.y} ${VIEW.size} ${VIEW.size}`;

export const LIMITS = {
  width: { min: 4, max: 600, step: 1 },
  height: { min: 4, max: 600, step: 1 },
  rotation: { min: -180, max: 180, step: 1 },
  x: { min: VIEW.x, max: VIEW.x + VIEW.size, step: 1 },
  y: { min: VIEW.y, max: VIEW.y + VIEW.size, step: 1 },
} as const;

export type NumericField = keyof typeof LIMITS;

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function clampField(field: NumericField, value: number): number {
  const { min, max } = LIMITS[field];
  return Math.round(clamp(value, min, max) * 10) / 10;
}

/** 将任意角度归一化到 [-180, 180] */
export function normalizeAngle(deg: number): number {
  if (!Number.isFinite(deg)) return 0;
  let a = ((deg + 180) % 360 + 360) % 360 - 180;
  if (a === -180 && deg > 0) a = 180;
  return Math.round(a * 10) / 10;
}
