/**
 * 素材（形状）定义规范
 *
 * - 每个素材在自己的局部坐标盒 (0,0)–(width,height) 内绘制。
 * - anchor 是素材的连接锚点（局部坐标）。图层的 x/y 指的是锚点在画布中的位置，
 *   画布坐标系以蝴蝶结中心为原点 (0,0)，所以 x=0,y=0 即锚点与蝴蝶结中心对齐。
 * - 旋转、翻转均以锚点为参考点。
 *   · 主体 / 中心饰品：锚点位于形状中心。
 *   · 垂带：锚点位于顶部中央（垂带从中心处向下垂落）。
 * - 路径只使用 SVG Path 字符串；role=base 会用图层颜色填充，
 *   role=detail 是褶皱/装饰线，只描边（颜色自动加深）。
 */
export type ShapeCategory = 'body' | 'tail' | 'center';

export interface ShapePath {
  d: string;
  role: 'base' | 'detail';
}

export interface ShapeDef {
  id: string;
  category: ShapeCategory;
  name: string;
  /** 局部坐标盒宽度 */
  width: number;
  /** 局部坐标盒高度 */
  height: number;
  /** 连接锚点（局部坐标） */
  anchor: { x: number; y: number };
  paths: ShapePath[];
  /** 新建图层时的默认显示尺寸（画布单位，画布为 400×400） */
  defaultSize: { width: number; height: number };
}
