import { describe, expect, it } from 'vitest';
import { createDesign } from '../src/model/factory';
import { editorReducer, initEditor, type EditorAction, type EditorState } from '../src/state/editorReducer';

const run = (state: EditorState, ...actions: EditorAction[]) => actions.reduce(editorReducer, state);

describe('图层管理与撤销重做', () => {
  it('添加图层会选中新图层，并可撤销 / 重做', () => {
    let s = initEditor(createDesign({ blank: true }));
    s = run(s, { type: 'addLayer', shapeId: 'body-round' });
    expect(s.present.layers).toHaveLength(1);
    expect(s.selectedId).toBe(s.present.layers[0].id);
    s = run(s, { type: 'undo' });
    expect(s.present.layers).toHaveLength(0);
    expect(s.selectedId).toBeNull();
    s = run(s, { type: 'redo' });
    expect(s.present.layers).toHaveLength(1);
  });

  it('复制、删除、调整顺序', () => {
    let s = initEditor(createDesign()); // tail, body, center
    const [tail, body, center] = s.present.layers;
    s = run(s, { type: 'duplicateLayer', id: body.id });
    expect(s.present.layers.map((l) => l.shapeId)).toEqual(['tail-swallow', 'body-round', 'body-round', 'center-knot']);
    expect(s.present.layers[2].id).not.toBe(body.id);
    s = run(s, { type: 'moveLayer', id: tail.id, direction: 'top' });
    expect(s.present.layers.at(-1)!.id).toBe(tail.id);
    s = run(s, { type: 'moveLayer', id: tail.id, direction: 'down' });
    expect(s.present.layers.at(-2)!.id).toBe(tail.id);
    s = run(s, { type: 'moveLayer', id: center.id, direction: 'bottom' });
    expect(s.present.layers[0].id).toBe(center.id);
    s = run(s, { type: 'select', id: center.id }, { type: 'removeLayer', id: center.id });
    expect(s.present.layers.some((l) => l.id === center.id)).toBe(false);
    expect(s.selectedId).not.toBe(center.id);
  });

  it('锁定比例时修改宽度会联动高度，数值被限制在范围内', () => {
    let s = initEditor(createDesign());
    const body = s.present.layers[1];
    s = run(s, { type: 'updateLayer', id: body.id, patch: { width: body.width * 2 } });
    const l = s.present.layers[1];
    expect(l.height).toBeCloseTo(body.height * 2, 0);
    s = run(s, { type: 'updateLayer', id: body.id, patch: { lockRatio: false } }, { type: 'updateLayer', id: body.id, patch: { width: 100 } });
    expect(s.present.layers[1].height).toBe(l.height);
    s = run(s, { type: 'updateLayer', id: body.id, patch: { x: 9999, rotation: 270 } });
    expect(s.present.layers[1].x).toBe(200);
    s = run(s, { type: 'updateLayer', id: body.id, patch: { y: -999 } });
    expect(s.present.layers[1].y).toBe(-150);
    expect(s.present.layers[1].rotation).toBe(-90);
  });

  it('同一键在时间窗口内的连续修改合并为一步撤销', () => {
    let s = initEditor(createDesign());
    const id = s.present.layers[0].id;
    s = run(
      s,
      { type: 'updateLayer', id, patch: { rotation: 10 }, coalesce: 'k', time: 1000 },
      { type: 'updateLayer', id, patch: { rotation: 20 }, coalesce: 'k', time: 1100 },
      { type: 'updateLayer', id, patch: { rotation: 30 }, coalesce: 'k', time: 1200 },
    );
    expect(s.past).toHaveLength(1);
    s = run(s, { type: 'updateLayer', id, patch: { rotation: 40 }, coalesce: 'k', time: 9000 });
    expect(s.past).toHaveLength(2);
    s = run(s, { type: 'undo' }, { type: 'undo' });
    expect(s.present.layers[0].rotation).toBe(0);
  });

  it('批量换色只替换匹配颜色', () => {
    let s = initEditor(createDesign());
    const before = s.present.layers.map((l) => l.color);
    s = run(s, { type: 'replaceColor', from: before[1], to: '#123456' });
    expect(s.present.layers.map((l) => l.color)).toEqual([before[0], '#123456', before[2]]);
  });

  it('无变化的操作不产生历史记录', () => {
    let s = initEditor(createDesign());
    const id = s.present.layers[0].id;
    s = run(s, { type: 'updateLayer', id, patch: { x: 0 } }, { type: 'moveLayer', id, direction: 'down' });
    expect(s.past).toHaveLength(0);
  });
});
