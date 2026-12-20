import { useRef } from 'react';
import { VIEW, VIEW_BOX } from '../model/limits';
import type { Design } from '../model/types';
import { renderLayers } from './geometry';

interface Props {
  design: Design;
  selectedId: string | null;
  showGuides: boolean;
  onSelect: (id: string | null) => void;
  /** 拖动图层；key 在一次拖动中保持不变，用于合并撤销步骤 */
  onMove: (id: string, x: number, y: number, key: string) => void;
}

interface DragState {
  id: string;
  pointerId: number;
  start: { x: number; y: number };
  origin: { x: number; y: number };
  moved: boolean;
  key: string;
}

const DRAG_THRESHOLD = 3;
let dragCounter = 0;

export function BowCanvas({ design, selectedId, showGuides, onSelect, onMove }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const drag = useRef<DragState | null>(null);
  const rendered = renderLayers(design.layers);
  const selected = rendered.find((rl) => rl.layer.id === selectedId);

  const toCanvas = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    const m = svg?.getScreenCTM();
    if (!svg || !m) return { x: 0, y: 0 };
    const p = new DOMPoint(clientX, clientY).matrixTransform(m.inverse());
    return { x: p.x, y: p.y };
  };

  const onLayerDown = (e: React.PointerEvent, id: string) => {
    e.stopPropagation();
    if (e.button !== 0) return;
    onSelect(id);
    const layer = design.layers.find((l) => l.id === id);
    if (!layer) return;
    svgRef.current?.setPointerCapture(e.pointerId);
    drag.current = {
      id,
      pointerId: e.pointerId,
      start: toCanvas(e.clientX, e.clientY),
      origin: { x: layer.x, y: layer.y },
      moved: false,
      key: `drag:${++dragCounter}`,
    };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.pointerId !== e.pointerId) return;
    const p = toCanvas(e.clientX, e.clientY);
    const dx = p.x - d.start.x;
    const dy = p.y - d.start.y;
    if (!d.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
    d.moved = true;
    onMove(d.id, Math.round(d.origin.x + dx), Math.round(d.origin.y + dy), d.key);
  };

  const endDrag = (e: React.PointerEvent) => {
    if (drag.current?.pointerId === e.pointerId) drag.current = null;
  };

  const transparent = design.background === 'transparent';

  return (
    <svg
      ref={svgRef}
      className="bow-canvas"
      viewBox={VIEW_BOX}
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label={`蝴蝶结预览：${design.name}`}
      onPointerDown={() => onSelect(null)}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
    >
      <defs>
        <pattern id="checker" width="20" height="20" patternUnits="userSpaceOnUse">
          <rect width="20" height="20" fill="#ffffff" />
          <rect width="10" height="10" fill="#eceff3" />
          <rect x="10" y="10" width="10" height="10" fill="#eceff3" />
        </pattern>
      </defs>
      <rect
        x={VIEW.x}
        y={VIEW.y}
        width={VIEW.size}
        height={VIEW.size}
        fill={transparent ? 'url(#checker)' : design.background}
      />
      {showGuides && (
        <g className="guides" pointerEvents="none">
          <line x1={VIEW.x} y1={0} x2={VIEW.x + VIEW.size} y2={0} />
          <line x1={0} y1={VIEW.y} x2={0} y2={VIEW.y + VIEW.size} />
          <circle r={4} />
        </g>
      )}
      {rendered.map((rl) => (
        <g
          key={rl.layer.id}
          transform={rl.transform}
          className="layer-hit"
          onPointerDown={(e) => onLayerDown(e, rl.layer.id)}
        >
          {rl.paths.map((p, i) => (
            <path
              key={i}
              d={p.d}
              fill={p.fill}
              stroke={p.stroke}
              strokeWidth={p.strokeWidth}
              strokeLinejoin="round"
              strokeLinecap="round"
              opacity={p.opacity}
            />
          ))}
        </g>
      ))}
      {selected && (
        <g pointerEvents="none" className="selection">
          <g transform={selected.transform}>
            <rect
              x={0}
              y={0}
              width={selected.shape.width}
              height={selected.shape.height}
              vectorEffect="non-scaling-stroke"
            />
          </g>
          <circle cx={selected.layer.x} cy={selected.layer.y} r={4} />
        </g>
      )}
    </svg>
  );
}
