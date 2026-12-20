import type { ShapeDef } from '../shapes';
import { shade } from '../model/color';

/** 素材缩略图：直接在素材的局部坐标盒中绘制。 */
export function ShapeThumb({ shape, color = '#e8507a', size = 44 }: { shape: ShapeDef; color?: string; size?: number }) {
  const pad = Math.max(shape.width, shape.height) * 0.06;
  return (
    <svg
      width={size}
      height={size}
      viewBox={`${-pad} ${-pad} ${shape.width + pad * 2} ${shape.height + pad * 2}`}
      aria-hidden="true"
      className="shape-thumb"
    >
      {shape.paths.map((p, i) =>
        p.role === 'base' ? (
          <path key={i} d={p.d} fill={color} stroke={shade(color, -0.28)} strokeWidth={pad * 0.3} strokeLinejoin="round" />
        ) : (
          <path key={i} d={p.d} fill="none" stroke={shade(color, -0.35)} strokeWidth={pad * 0.35} strokeLinecap="round" opacity={0.75} />
        ),
      )}
    </svg>
  );
}
