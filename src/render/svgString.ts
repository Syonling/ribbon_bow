import { VIEW, VIEW_BOX } from '../model/limits';
import type { Design } from '../model/types';
import { renderLayers } from './geometry';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export interface SvgExportOptions {
  /** 输出像素尺寸（宽=高），默认 800 */
  size?: number;
  /** 是否绘制背景色，默认 true（背景为 transparent 时始终不绘制） */
  background?: boolean;
}

/** 将设计序列化为独立的 SVG 文本（用于 SVG 导出、PNG 导出与缩略图）。 */
export function designToSvg(design: Design, options: SvgExportOptions = {}): string {
  const size = options.size ?? 800;
  const parts: string[] = [];
  parts.push(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="${VIEW_BOX}">`,
  );
  parts.push(`<title>${esc(design.name)}</title>`);
  if (options.background !== false && design.background !== 'transparent') {
    parts.push(
      `<rect x="${VIEW.x}" y="${VIEW.y}" width="${VIEW.size}" height="${VIEW.size}" fill="${esc(design.background)}"/>`,
    );
  }
  for (const rl of renderLayers(design.layers)) {
    parts.push(`<g transform="${rl.transform}" data-layer="${esc(rl.layer.name)}">`);
    for (const p of rl.paths) {
      parts.push(
        `<path d="${esc(p.d)}" fill="${p.fill}" stroke="${p.stroke}" stroke-width="${p.strokeWidth}" stroke-linejoin="round" stroke-linecap="round"${p.opacity < 1 ? ` opacity="${p.opacity}"` : ''}/>`,
      );
    }
    parts.push('</g>');
  }
  parts.push('</svg>');
  return parts.join('\n');
}
