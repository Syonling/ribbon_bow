import { useState } from 'react';
import { CATEGORIES, shapesOf, type ShapeCategory } from '../shapes';
import { ShapeThumb } from '../render/ShapeThumb';
import type { EditorAction } from '../state/editorReducer';

export function AssetLibrary({ dispatch, onAdded }: { dispatch: (a: EditorAction) => void; onAdded: (name: string) => void }) {
  const [category, setCategory] = useState<ShapeCategory>('body');
  const cat = CATEGORIES.find((c) => c.id === category)!;
  return (
    <div className="panel">
      <h3 className="panel-title">素材库</h3>
      <div className="segmented" role="tablist">
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            role="tab"
            aria-selected={c.id === category}
            className={c.id === category ? 'active' : ''}
            onClick={() => setCategory(c.id)}
          >
            {c.label}
          </button>
        ))}
      </div>
      <div className="shape-grid">
        {shapesOf(category).map((shape) => (
          <button
            key={shape.id}
            type="button"
            className="shape-tile"
            title={`添加${shape.name}`}
            onClick={() => {
              dispatch({ type: 'addLayer', shapeId: shape.id, color: cat.defaultColor });
              onAdded(shape.name);
            }}
          >
            <ShapeThumb shape={shape} color={cat.defaultColor} size={48} />
            <span>{shape.name}</span>
          </button>
        ))}
      </div>
      <p className="hint">点击素材即添加为新图层，并自动对齐到蝴蝶结中心。</p>
    </div>
  );
}
