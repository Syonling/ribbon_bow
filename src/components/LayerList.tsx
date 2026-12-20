import type { Design } from '../model/types';
import { getShape, categoryLabel } from '../shapes';
import { ShapeThumb } from '../render/ShapeThumb';
import type { EditorAction } from '../state/editorReducer';
import { Icon } from './Icon';

interface Props {
  design: Design;
  selectedId: string | null;
  dispatch: (a: EditorAction) => void;
}

export function LayerList({ design, selectedId, dispatch }: Props) {
  const rows = [...design.layers].reverse(); // 列表顶部 = 最前面的图层
  const last = design.layers.length - 1;
  return (
    <div className="panel">
      <h3 className="panel-title">
        图层 <span className="count">{design.layers.length}</span>
      </h3>
      {rows.length === 0 && <p className="empty">还没有图层，从素材库添加一个吧。</p>}
      <ul className="layer-list">
        {rows.map((layer) => {
          const shape = getShape(layer.shapeId);
          const index = design.layers.indexOf(layer);
          const active = layer.id === selectedId;
          return (
            <li key={layer.id} className={`layer-row${active ? ' active' : ''}${layer.visible ? '' : ' hidden'}`}>
              <button
                type="button"
                className="layer-main"
                onClick={() => dispatch({ type: 'select', id: layer.id })}
                aria-pressed={active}
              >
                {shape && <ShapeThumb shape={shape} color={layer.color} size={34} />}
                <span className="layer-text">
                  <span className="layer-name">{layer.name}</span>
                  <span className="layer-meta">{shape ? categoryLabel(shape.category) : ''}</span>
                </span>
              </button>
              <div className="layer-actions">
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => dispatch({ type: 'updateLayer', id: layer.id, patch: { visible: !layer.visible } })}
                  aria-label={layer.visible ? '隐藏图层' : '显示图层'}
                  title={layer.visible ? '隐藏' : '显示'}
                >
                  <Icon name={layer.visible ? 'eye' : 'eyeOff'} />
                </button>
                <button
                  type="button"
                  className="icon-btn"
                  disabled={index === last}
                  onClick={() => dispatch({ type: 'moveLayer', id: layer.id, direction: 'up' })}
                  aria-label="上移一层"
                  title="上移"
                >
                  <Icon name="up" />
                </button>
                <button
                  type="button"
                  className="icon-btn"
                  disabled={index === 0}
                  onClick={() => dispatch({ type: 'moveLayer', id: layer.id, direction: 'down' })}
                  aria-label="下移一层"
                  title="下移"
                >
                  <Icon name="down" />
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      {selectedId && design.layers.some((l) => l.id === selectedId) && (
        <div className="button-row">
          <button type="button" className="btn" onClick={() => dispatch({ type: 'duplicateLayer', id: selectedId })}>
            <Icon name="copy" /> 复制图层
          </button>
          <button type="button" className="btn danger" onClick={() => dispatch({ type: 'removeLayer', id: selectedId })}>
            <Icon name="trash" /> 删除图层
          </button>
        </div>
      )}
    </div>
  );
}
