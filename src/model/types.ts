export interface Layer {
  id: string;
  shapeId: string;
  name: string;
  color: string;
  width: number;
  height: number;
  /** 旋转角度（度），以锚点为中心 */
  rotation: number;
  /** 锚点相对蝴蝶结中心的水平位置 */
  x: number;
  /** 锚点相对蝴蝶结中心的垂直位置 */
  y: number;
  flipX: boolean;
  flipY: boolean;
  lockRatio: boolean;
  visible: boolean;
}

export interface Design {
  id: string;
  name: string;
  /** 画布背景色，'transparent' 表示透明 */
  background: string;
  /** 图层数组：下标 0 为最底层 */
  layers: Layer[];
  createdAt: number;
  updatedAt: number;
}

export type LayerPatch = Partial<Omit<Layer, 'id'>>;

export const APP_ID = 'ribbon-bow-designer';
export const SCHEMA_VERSION = 1;
