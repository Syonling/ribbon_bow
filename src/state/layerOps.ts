import { createLayer } from '../model/factory';
import { uid } from '../model/id';
import { normalizeHex } from '../model/color';
import { clampField, normalizeAngle } from '../model/limits';
import type { Design, Layer, LayerPatch } from '../model/types';

/** 纯函数：所有图层操作都返回新的 Design，不修改原对象。 */

function withLayers(design: Design, layers: Layer[]): Design {
  return { ...design, layers };
}

export function addLayer(design: Design, shapeId: string, overrides: Partial<Layer> = {}): { design: Design; layer: Layer } {
  const layer = createLayer(shapeId, overrides);
  return { design: withLayers(design, [...design.layers, layer]), layer };
}

export function removeLayer(design: Design, id: string): Design {
  return withLayers(design, design.layers.filter((l) => l.id !== id));
}

export function duplicateLayer(design: Design, id: string): { design: Design; layer: Layer | null } {
  const index = design.layers.findIndex((l) => l.id === id);
  if (index < 0) return { design, layer: null };
  const src = design.layers[index];
  const copy: Layer = { ...src, id: uid('l_'), name: `${src.name} 副本`, x: clampField('x', src.x + 12), y: clampField('y', src.y + 12) };
  const layers = [...design.layers];
  layers.splice(index + 1, 0, copy);
  return { design: withLayers(design, layers), layer: copy };
}

export type MoveDirection = 'up' | 'down' | 'top' | 'bottom';

/** up = 上移一层（更靠前），top = 置于最前 */
export function moveLayer(design: Design, id: string, direction: MoveDirection): Design {
  const index = design.layers.findIndex((l) => l.id === id);
  if (index < 0) return design;
  const last = design.layers.length - 1;
  const target =
    direction === 'up' ? Math.min(last, index + 1)
    : direction === 'down' ? Math.max(0, index - 1)
    : direction === 'top' ? last
    : 0;
  if (target === index) return design;
  const layers = [...design.layers];
  const [item] = layers.splice(index, 1);
  layers.splice(target, 0, item);
  return withLayers(design, layers);
}

/** 应用属性修改：数值夹取范围；锁定比例时联动另一边。 */
export function applyLayerPatch(layer: Layer, patch: LayerPatch): Layer {
  const next: Layer = { ...layer, ...patch };
  const ratio = layer.height / layer.width;
  if (next.lockRatio && layer.lockRatio) {
    if (patch.width !== undefined && patch.height === undefined) next.height = patch.width * ratio;
    else if (patch.height !== undefined && patch.width === undefined) next.width = patch.height / ratio;
  }
  next.width = clampField('width', next.width);
  next.height = clampField('height', next.height);
  next.x = clampField('x', next.x);
  next.y = clampField('y', next.y);
  next.rotation = normalizeAngle(next.rotation);
  next.color = normalizeHex(next.color) ?? layer.color;
  next.name = next.name.slice(0, 40);
  return next;
}

export function updateLayer(design: Design, id: string, patch: LayerPatch): Design {
  let changed = false;
  const layers = design.layers.map((l) => {
    if (l.id !== id) return l;
    const next = applyLayerPatch(l, patch);
    if ((Object.keys(next) as (keyof Layer)[]).some((k) => next[k] !== l[k])) changed = true;
    return next;
  });
  return changed ? withLayers(design, layers) : design;
}

/** 批量换色：把设计中所有 from 颜色的图层改为 to */
export function replaceColor(design: Design, from: string, to: string): Design {
  const f = normalizeHex(from);
  const t = normalizeHex(to);
  if (!f || !t || f === t) return design;
  if (!design.layers.some((l) => l.color === f)) return design;
  return withLayers(design, design.layers.map((l) => (l.color === f ? { ...l, color: t } : l)));
}

export function usedColors(design: Design): string[] {
  return [...new Set(design.layers.map((l) => l.color))];
}
