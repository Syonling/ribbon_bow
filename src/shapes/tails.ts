import { symmetric } from './pathUtils';
import type { ShapeDef } from './types';

/** 垂带：局部坐标盒 120×160，锚点为顶部中央 (60,4)。只需绘制左侧垂带，右侧自动镜像。 */
const W = 120;
const H = 160;
const anchor = { x: 60, y: 4 };
const defaultSize = { width: 138, height: 184 };

export const TAIL_SHAPES: ShapeDef[] = [
  {
    id: 'tail-swallow',
    category: 'tail',
    name: '燕尾型',
    width: W,
    height: H,
    anchor,
    defaultSize,
    paths: symmetric(W, { base: ['M52,0 L66,8 L40,158 L29,143 L13,152 Z'] }),
  },
  {
    id: 'tail-diagonal',
    category: 'tail',
    name: '斜切型',
    width: W,
    height: H,
    anchor,
    defaultSize,
    paths: symmetric(W, { base: ['M52,0 L66,8 L42,156 L13,134 Z'] }),
  },
  {
    id: 'tail-flat',
    category: 'tail',
    name: '平切型',
    width: W,
    height: H,
    anchor,
    defaultSize,
    paths: symmetric(W, { base: ['M52,0 L66,8 L42,154 L16,150 Z'] }),
  },
  {
    id: 'tail-curved',
    category: 'tail',
    name: '弧形',
    width: W,
    height: H,
    anchor,
    defaultSize,
    paths: symmetric(W, {
      base: ['M52,0 L66,8 C62,62 22,92 36,156 L13,150 C2,92 46,62 52,0 Z'],
    }),
  },
  {
    id: 'tail-wide',
    category: 'tail',
    name: '宽尾型',
    width: W,
    height: H,
    anchor,
    defaultSize,
    paths: symmetric(W, {
      base: ['M54,0 L66,8 Q50,90 52,152 L30,140 L4,152 Q28,80 54,0 Z'],
    }),
  },
];
