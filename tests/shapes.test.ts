import { describe, expect, it } from 'vitest';
import { CATEGORIES, SHAPES, shapesOf } from '../src/shapes';
import { mirrorPathX } from '../src/shapes/pathUtils';

describe('素材库', () => {
  it('每个分类至少 5 种形状', () => {
    for (const c of CATEGORIES) expect(shapesOf(c.id).length).toBeGreaterThanOrEqual(5);
  });

  it('id 唯一，锚点在坐标盒内，至少有一条填充路径', () => {
    const ids = new Set<string>();
    for (const s of SHAPES) {
      expect(ids.has(s.id)).toBe(false);
      ids.add(s.id);
      expect(s.anchor.x).toBeGreaterThanOrEqual(0);
      expect(s.anchor.x).toBeLessThanOrEqual(s.width);
      expect(s.anchor.y).toBeGreaterThanOrEqual(0);
      expect(s.anchor.y).toBeLessThanOrEqual(s.height);
      expect(s.paths.some((p) => p.role === 'base')).toBe(true);
      for (const p of s.paths) expect(p.d).toMatch(/^M/);
    }
  });

  it('路径坐标不超出坐标盒（允许 2 单位容差）', () => {
    for (const s of SHAPES) {
      for (const p of s.paths) {
        // 只检查不含 A 命令的路径（弧线参数不全是坐标）
        if (/A/.test(p.d)) continue;
        const nums = p.d.match(/-?\d*\.?\d+/g)!.map(Number);
        nums.forEach((n, i) => {
          const limit = i % 2 === 0 ? s.width : s.height;
          expect(n, `${s.id}: ${p.d}`).toBeGreaterThanOrEqual(-2);
          expect(n, `${s.id}: ${p.d}`).toBeLessThanOrEqual(limit + 2);
        });
      }
    }
  });

  it('mirrorPathX 只镜像 x 坐标', () => {
    expect(mirrorPathX('M10,20 L30,40 C1,2 3,4 5,6 H8 V9 Z', 100)).toBe('M90 20L70 40C99 2 97 4 95 6H92V9Z');
  });

  it('mirrorPathX 拒绝相对坐标命令', () => {
    expect(() => mirrorPathX('M0,0 l10,10', 100)).toThrow();
  });
});
