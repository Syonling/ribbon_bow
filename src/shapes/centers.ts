import type { ShapeDef } from './types';

/** 中心饰品：锚点为形状中心。非对称拼接，直接给出完整路径（可使用 A 弧线命令）。 */
export const CENTER_SHAPES: ShapeDef[] = [
  {
    id: 'center-knot',
    category: 'center',
    name: '结扣型',
    width: 44,
    height: 60,
    anchor: { x: 22, y: 30 },
    defaultSize: { width: 40, height: 56 },
    paths: [
      { role: 'base', d: 'M12,4 L32,4 Q40,4 40,12 L40,48 Q40,56 32,56 L12,56 Q4,56 4,48 L4,12 Q4,4 12,4 Z' },
      { role: 'detail', d: 'M12,15 Q22,21 32,15' },
      { role: 'detail', d: 'M12,45 Q22,39 32,45' },
    ],
  },
  {
    id: 'center-circle',
    category: 'center',
    name: '圆形',
    width: 60,
    height: 60,
    anchor: { x: 30, y: 30 },
    defaultSize: { width: 50, height: 50 },
    paths: [{ role: 'base', d: 'M4,30 A26,26 0 1 0 56,30 A26,26 0 1 0 4,30 Z' }],
  },
  {
    id: 'center-ellipse',
    category: 'center',
    name: '椭圆形',
    width: 44,
    height: 60,
    anchor: { x: 22, y: 30 },
    defaultSize: { width: 40, height: 54 },
    paths: [{ role: 'base', d: 'M2,30 A20,28 0 1 0 42,30 A20,28 0 1 0 2,30 Z' }],
  },
  {
    id: 'center-heart',
    category: 'center',
    name: '心形',
    width: 60,
    height: 56,
    anchor: { x: 30, y: 28 },
    defaultSize: { width: 56, height: 52 },
    paths: [
      {
        role: 'base',
        d: 'M30,52 C12,40 2,28 6,16 C10,4 26,2 30,14 C34,2 50,4 54,16 C58,28 48,40 30,52 Z',
      },
    ],
  },
  {
    id: 'center-drop',
    category: 'center',
    name: '水滴形',
    width: 44,
    height: 60,
    anchor: { x: 22, y: 34 },
    defaultSize: { width: 40, height: 54 },
    paths: [{ role: 'base', d: 'M22,2 C30,16 40,26 40,40 A18,18 0 0 1 4,40 C4,26 14,16 22,2 Z' }],
  },
  {
    id: 'center-diamond',
    category: 'center',
    name: '菱形',
    width: 60,
    height: 60,
    anchor: { x: 30, y: 30 },
    defaultSize: { width: 50, height: 50 },
    paths: [
      { role: 'base', d: 'M30,2 L58,30 L30,58 L2,30 Z' },
      { role: 'detail', d: 'M30,14 L46,30 L30,46 L14,30 Z' },
    ],
  },
];
