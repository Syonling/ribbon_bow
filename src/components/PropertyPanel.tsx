import type { Layer, LayerPatch } from '../model/types';
import { LIMITS } from '../model/limits';
import { getShape, shapesOf, categoryLabel } from '../shapes';
import { ShapeThumb } from '../render/ShapeThumb';
import type { EditorAction } from '../state/editorReducer';
import { Icon } from './Icon';
import { NumberField } from './NumberField';

interface Props {
  layer: Layer | null;
  isTop: boolean;
  isBottom: boolean;
  dispatch: (a: EditorAction) => void;
}

export function PropertyPanel({ layer, isTop, isBottom, dispatch }: Props) {
  if (!layer) {
    return (
      <div className="panel">
        <h3 className="panel-title">图层属性</h3>
        <p className="empty">点击画布中的部件或图层列表，选择要编辑的图层。</p>
      </div>
    );
  }
  const shape = getShape(layer.shapeId);
  const update = (patch: LayerPatch, field?: string) =>
    dispatch({ type: 'updateLayer', id: layer.id, patch, coalesce: field ? `${layer.id}:${field}` : undefined });
  const move = (direction: 'up' | 'down' | 'top' | 'bottom') => dispatch({ type: 'moveLayer', id: layer.id, direction });

  return (
    <div className="panel">
      <h3 className="panel-title">图层属性</h3>
      <label className="field-label stacked">
        <span>图层名称</span>
        <input
          type="text"
          className="text-input"
          value={layer.name}
          maxLength={40}
          onChange={(e) => update({ name: e.target.value }, 'name')}
        />
      </label>

      {shape && (
        <div className="field-group">
          <div className="field-label">
            <span>形状（{categoryLabel(shape.category)}）</span>
          </div>
          <div className="shape-grid compact">
            {shapesOf(shape.category).map((s) => (
              <button
                key={s.id}
                type="button"
                className={`shape-tile${s.id === layer.shapeId ? ' active' : ''}`}
                aria-pressed={s.id === layer.shapeId}
                onClick={() => {
                  if (s.id === layer.shapeId) return;
                  const keepName = layer.name === shape.name;
                  update({ shapeId: s.id, ...(keepName ? { name: s.name } : {}) });
                }}
              >
                <ShapeThumb shape={s} color={layer.color} size={36} />
                <span>{s.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="field-group">
        <NumberField label="宽度" {...LIMITS.width} value={layer.width} onChange={(v) => update({ width: v }, 'width')} />
        <NumberField label="高度" {...LIMITS.height} value={layer.height} onChange={(v) => update({ height: v }, 'height')} />
        <div className="toggle-row">
          <button
            type="button"
            className={`toggle${layer.lockRatio ? ' on' : ''}`}
            aria-pressed={layer.lockRatio}
            onClick={() => update({ lockRatio: !layer.lockRatio })}
          >
            <Icon name={layer.lockRatio ? 'lock' : 'unlock'} /> 锁定宽高比
          </button>
          {shape && (
            <button
              type="button"
              className="toggle"
              onClick={() => update({ width: shape.defaultSize.width, height: shape.defaultSize.height })}
            >
              <Icon name="reset" /> 默认尺寸
            </button>
          )}
        </div>
      </div>

      <div className="field-group">
        <NumberField label="旋转角度" {...LIMITS.rotation} unit="°" value={layer.rotation} onChange={(v) => update({ rotation: v }, 'rotation')} />
        <NumberField label="水平位置" {...LIMITS.x} value={layer.x} onChange={(v) => update({ x: v }, 'x')} />
        <NumberField label="垂直位置" {...LIMITS.y} value={layer.y} onChange={(v) => update({ y: v }, 'y')} />
        <div className="toggle-row">
          <button type="button" className={`toggle${layer.flipX ? ' on' : ''}`} aria-pressed={layer.flipX} onClick={() => update({ flipX: !layer.flipX })}>
            <Icon name="flipH" /> 水平翻转
          </button>
          <button type="button" className={`toggle${layer.flipY ? ' on' : ''}`} aria-pressed={layer.flipY} onClick={() => update({ flipY: !layer.flipY })}>
            <Icon name="flipV" /> 垂直翻转
          </button>
          <button type="button" className="toggle" onClick={() => update({ x: 0, y: 0, rotation: 0 })}>
            <Icon name="reset" /> 回到中心
          </button>
        </div>
      </div>

      <div className="field-group">
        <div className="field-label">
          <span>图层顺序与操作</span>
        </div>
        <div className="toggle-row">
          <button type="button" className="toggle" disabled={isTop} onClick={() => move('top')}>
            <Icon name="top" /> 置顶
          </button>
          <button type="button" className="toggle" disabled={isTop} onClick={() => move('up')}>
            <Icon name="up" /> 上移
          </button>
          <button type="button" className="toggle" disabled={isBottom} onClick={() => move('down')}>
            <Icon name="down" /> 下移
          </button>
          <button type="button" className="toggle" disabled={isBottom} onClick={() => move('bottom')}>
            <Icon name="bottom" /> 置底
          </button>
        </div>
        <div className="toggle-row">
          <button type="button" className={`toggle${layer.visible ? '' : ' on'}`} aria-pressed={!layer.visible} onClick={() => update({ visible: !layer.visible })}>
            <Icon name={layer.visible ? 'eye' : 'eyeOff'} /> {layer.visible ? '隐藏' : '显示'}
          </button>
          <button type="button" className="toggle" onClick={() => dispatch({ type: 'duplicateLayer', id: layer.id })}>
            <Icon name="copy" /> 复制
          </button>
          <button type="button" className="toggle danger" onClick={() => dispatch({ type: 'removeLayer', id: layer.id })}>
            <Icon name="trash" /> 删除
          </button>
        </div>
      </div>
    </div>
  );
}
