import { symmetric } from './pathUtils';
import type { ShapeDef } from './types';

/** 蝴蝶结主体：局部坐标盒 200×120，锚点为中心 (100,60)。只需绘制左翼，右翼自动镜像。 */
const W = 200;
const H = 120;
const anchor = { x: 100, y: 60 };
const defaultSize = { width: 260, height: 156 };

export const BODY_SHAPES: ShapeDef[] = [
  {
    id: 'body-round',
    category: 'body',
    name: '圆弧型',
    width: W,
    height: H,
    anchor,
    defaultSize,
    paths: symmetric(W, {
      base: ['M100,60 C82,30 36,4 16,18 C2,30 2,90 16,102 C36,116 82,90 100,60 Z'],
      detail: ['M96,58 C74,50 46,42 30,48', 'M96,62 C74,70 46,78 30,72'],
    }),
  },
  {
    id: 'body-triangle',
    category: 'body',
    name: '三角型',
    width: W,
    height: H,
    anchor,
    defaultSize,
    paths: symmetric(W, {
      base: ['M100,60 L12,8 Q2,60 12,112 Z'],
      detail: ['M96,59 L34,40', 'M96,61 L34,80'],
    }),
  },
  {
    id: 'body-wide',
    category: 'body',
    name: '宽翼型',
    width: W,
    height: H,
    anchor,
    defaultSize: { width: 280, height: 168 },
    paths: symmetric(W, {
      base: ['M100,60 C78,18 26,2 6,10 C0,36 0,84 6,110 C26,118 78,102 100,60 Z'],
      detail: ['M96,58 C70,44 36,34 20,38', 'M96,62 C70,76 36,86 20,82'],
    }),
  },
  {
    id: 'body-narrow',
    category: 'body',
    name: '窄翼型',
    width: W,
    height: H,
    anchor,
    defaultSize: { width: 260, height: 130 },
    paths: symmetric(W, {
      base: ['M100,60 C80,42 30,26 6,32 C0,48 0,72 6,88 C30,94 80,78 100,60 Z'],
      detail: ['M96,60 C70,56 42,54 24,58'],
    }),
  },
  {
    id: 'body-multi',
    category: 'body',
    name: '多折型',
    width: W,
    height: H,
    anchor,
    defaultSize,
    paths: symmetric(W, {
      base: [
        'M100,60 C82,26 36,0 14,12 C2,24 30,52 100,60 Z',
        'M100,60 C30,68 2,96 14,108 C36,120 82,94 100,60 Z',
        'M100,60 C70,46 32,46 22,60 C32,74 70,74 100,60 Z',
      ],
    }),
  },
  {
    id: 'body-butterfly',
    category: 'body',
    name: '蝶翼型',
    width: W,
    height: H,
    anchor,
    defaultSize,
    paths: symmetric(W, {
      base: [
        'M100,60 C86,24 44,2 14,6 C2,24 22,56 100,60 Z',
        'M100,60 C44,64 20,84 28,106 C46,118 86,92 100,60 Z',
      ],
      detail: ['M96,57 C72,40 46,26 30,22'],
    }),
  },
];
