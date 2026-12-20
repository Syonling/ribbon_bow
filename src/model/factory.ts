import { CATEGORIES, getShape } from '../shapes';
import { uid } from './id';
import type { Design, Layer } from './types';

export function createLayer(shapeId: string, overrides: Partial<Layer> = {}): Layer {
  const shape = getShape(shapeId);
  if (!shape) throw new Error(`未知素材: ${shapeId}`);
  const color = CATEGORIES.find((c) => c.id === shape.category)?.defaultColor ?? '#e8507a';
  return {
    id: uid('l_'),
    shapeId,
    name: shape.name,
    color,
    width: shape.defaultSize.width,
    height: shape.defaultSize.height,
    rotation: 0,
    x: 0,
    y: 0,
    flipX: false,
    flipY: false,
    lockRatio: true,
    visible: true,
    ...overrides,
  };
}

export function createDesign(options: { blank?: boolean; name?: string } = {}): Design {
  const now = Date.now();
  const layers = options.blank
    ? []
    : [
        createLayer('tail-swallow', { color: '#c73866' }),
        createLayer('body-round', { color: '#e8507a' }),
        createLayer('center-knot', { color: '#b02a58' }),
      ];
  return {
    id: uid('d_'),
    name: options.name ?? '我的蝴蝶结',
    background: '#ffffff',
    layers,
    createdAt: now,
    updatedAt: now,
  };
}

/** 复制设计（新 id），可用于在副本上修改配色 */
export function cloneDesign(design: Design, name?: string): Design {
  const now = Date.now();
  return {
    ...design,
    id: uid('d_'),
    name: name ?? `${design.name} 副本`,
    layers: design.layers.map((l) => ({ ...l, id: uid('l_') })),
    createdAt: now,
    updatedAt: now,
  };
}
