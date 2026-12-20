import { shade } from '../model/color';
import type { Layer } from '../model/types';
import { getShape, type ShapeDef } from '../shapes';

export interface RenderPath {
  d: string;
  fill: string;
  stroke: string;
  strokeWidth: number;
  opacity: number;
  detail: boolean;
}

export interface RenderLayer {
  layer: Layer;
  shape: ShapeDef;
  transform: string;
  paths: RenderPath[];
}

const r = (n: number) => Math.round(n * 1000) / 1000;

/**
 * 图层变换：先把锚点移到原点，按尺寸缩放并翻转，再绕锚点旋转，最后平移到 (x, y)。
 * 画布坐标原点就是蝴蝶结中心，因此默认 x=y=0 时所有素材的锚点都对齐到中心。
 */
export function layerTransform(layer: Layer, shape: ShapeDef): string {
  const sx = (layer.flipX ? -1 : 1) * (layer.width / shape.width);
  const sy = (layer.flipY ? -1 : 1) * (layer.height / shape.height);
  return `translate(${r(layer.x)} ${r(layer.y)}) rotate(${r(layer.rotation)}) scale(${r(sx)} ${r(sy)}) translate(${r(-shape.anchor.x)} ${r(-shape.anchor.y)})`;
}

/** 计算单个图层的渲染数据；描边宽度按缩放补偿，使不同尺寸下视觉线宽接近。 */
export function renderLayer(layer: Layer): RenderLayer | null {
  const shape = getShape(layer.shapeId);
  if (!shape) return null;
  const scale = Math.sqrt((layer.width / shape.width) * (layer.height / shape.height)) || 1;
  const outline = shade(layer.color, -0.28);
  const crease = shade(layer.color, -0.35);
  const paths = shape.paths.map<RenderPath>((p) =>
    p.role === 'base'
      ? { d: p.d, fill: layer.color, stroke: outline, strokeWidth: r(1.2 / scale), opacity: 1, detail: false }
      : { d: p.d, fill: 'none', stroke: crease, strokeWidth: r(1.6 / scale), opacity: 0.75, detail: true },
  );
  return { layer, shape, transform: layerTransform(layer, shape), paths };
}

export function renderLayers(layers: Layer[]): RenderLayer[] {
  return layers.filter((l) => l.visible).map(renderLayer).filter((x): x is RenderLayer => x !== null);
}
