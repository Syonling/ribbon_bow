import { VIEW_BOX } from '../model/limits';
import type { Design } from '../model/types';
import { renderLayers } from './geometry';

export function DesignThumb({ design, size = 56 }: { design: Design; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox={VIEW_BOX}
      className="design-thumb"
      style={{ background: design.background === 'transparent' ? undefined : design.background }}
      aria-hidden="true"
    >
      {renderLayers(design.layers).map((rl) => (
        <g key={rl.layer.id} transform={rl.transform}>
          {rl.paths.map((p, i) => (
            <path key={i} d={p.d} fill={p.fill} stroke={p.stroke} strokeWidth={p.strokeWidth} opacity={p.opacity} />
          ))}
        </g>
      ))}
    </svg>
  );
}
