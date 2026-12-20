import { BODY_SHAPES } from './bodies';
import { CENTER_SHAPES } from './centers';
import { TAIL_SHAPES } from './tails';
import type { ShapeCategory, ShapeDef } from './types';

export type { ShapeCategory, ShapeDef, ShapePath } from './types';

/** 素材注册表：新增素材只需在对应分类文件的数组中追加定义。 */
export const SHAPES: readonly ShapeDef[] = [...TAIL_SHAPES, ...BODY_SHAPES, ...CENTER_SHAPES];

export const CATEGORIES: { id: ShapeCategory; label: string; defaultColor: string }[] = [
  { id: 'body', label: '蝴蝶结主体', defaultColor: '#e8507a' },
  { id: 'tail', label: '垂带', defaultColor: '#c73866' },
  { id: 'center', label: '中心饰品', defaultColor: '#b02a58' },
];

const byId = new Map(SHAPES.map((s) => [s.id, s]));

export function getShape(id: string): ShapeDef | undefined {
  return byId.get(id);
}

export function shapesOf(category: ShapeCategory): ShapeDef[] {
  return SHAPES.filter((s) => s.category === category);
}

export function categoryLabel(category: ShapeCategory): string {
  return CATEGORIES.find((c) => c.id === category)?.label ?? category;
}
