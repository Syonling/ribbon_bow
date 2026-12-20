import { describe, expect, it } from 'vitest';
import { cloneDesign, createDesign } from '../src/model/factory';
import { parseDesign, toExportJson } from '../src/model/validate';
import { designToSvg } from '../src/render/svgString';
import { createDesignStorage, type KeyValueStore } from '../src/storage/localStore';
import { decodeDesign, encodeDesign, readShareToken, buildShareUrl } from '../src/storage/shareLink';

const strip = (d: ReturnType<typeof createDesign>) => ({
  name: d.name,
  background: d.background,
  layers: d.layers.map(({ id: _id, ...rest }) => rest),
});

describe('JSON 导入导出', () => {
  it('导出后再导入得到相同设计', () => {
    const d = createDesign();
    const { design, warnings } = parseDesign(JSON.parse(toExportJson(d)));
    expect(warnings).toEqual([]);
    expect(design).toEqual(d);
  });

  it('非法数据被拒绝或修正', () => {
    expect(() => parseDesign({ foo: 1 })).toThrow();
    const { design, warnings } = parseDesign({
      name: '',
      background: 'red',
      layers: [
        { shapeId: 'nope' },
        { shapeId: 'body-round', color: 'zzz', width: -5, x: 1e9, rotation: 540, visible: 'yes' },
      ],
    });
    expect(warnings).toHaveLength(1);
    expect(design.layers).toHaveLength(1);
    const l = design.layers[0];
    expect(l.color).toMatch(/^#[0-9a-f]{6}$/);
    expect(l.width).toBeGreaterThan(0);
    expect(l.x).toBe(200);
    expect(l.rotation).toBe(180);
    expect(design.background).toBe('#ffffff');
  });
});

describe('分享链接', () => {
  it('编码后解码恢复设计参数', async () => {
    const d = createDesign();
    d.layers[1] = { ...d.layers[1], flipX: true, rotation: 12.5, x: -8, name: '自定义名', visible: false };
    d.background = 'transparent';
    const token = await encodeDesign(d);
    expect(token[0]).toBe('z');
    const restored = await decodeDesign(token);
    expect(strip(restored)).toEqual(strip(d));
    expect(restored.id).not.toBe(d.id);
  });

  it('生成并解析 URL hash', async () => {
    const url = await buildShareUrl(createDesign(), 'https://example.com/');
    const token = readShareToken(new URL(url).hash);
    expect(token).toBeTruthy();
    expect(url.length).toBeLessThan(600);
    await expect(decodeDesign('xabc')).rejects.toThrow();
  });
});

describe('本地存储', () => {
  const memory = (): KeyValueStore => {
    const m = new Map<string, string>();
    return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v) };
  };

  it('保存、列出、复制、删除设计', () => {
    const storage = createDesignStorage(memory());
    const a = createDesign({ name: 'A' });
    storage.saveCurrent(a);
    expect(storage.loadCurrent()).toEqual(a);
    storage.upsertSaved(a);
    const b = cloneDesign(a);
    b.updatedAt = a.updatedAt + 1;
    storage.upsertSaved(b);
    expect(storage.listSaved().map((d) => d.name)).toEqual(['A 副本', 'A']);
    storage.upsertSaved({ ...a, name: 'A2' });
    expect(storage.listSaved()).toHaveLength(2);
    storage.deleteSaved(b.id);
    expect(storage.listSaved().map((d) => d.name)).toEqual(['A2']);
  });

  it('存储不可用时不抛错', () => {
    const storage = createDesignStorage(null);
    expect(storage.saveCurrent(createDesign())).toBe(false);
    expect(storage.listSaved()).toEqual([]);
  });
});

describe('SVG 导出', () => {
  it('只包含可见图层，并转义名称', () => {
    const d = createDesign({ name: 'a<b>&"c' });
    d.layers[0] = { ...d.layers[0], visible: false };
    const svg = designToSvg(d, { size: 512 });
    expect(svg).toContain('width="512"');
    expect(svg).toContain('a&lt;b&gt;&amp;&quot;c');
    expect((svg.match(/<g /g) ?? []).length).toBe(2);
    expect(designToSvg(d, { background: false })).not.toContain('<rect');
  });
});
