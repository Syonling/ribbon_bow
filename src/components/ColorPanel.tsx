import { useState } from 'react';
import { BACKGROUND_PRESETS, PRESET_COLORS, normalizeHex } from '../model/color';
import type { Design, Layer } from '../model/types';
import type { EditorAction } from '../state/editorReducer';
import { usedColors } from '../state/layerOps';

interface Props {
  design: Design;
  layer: Layer | null;
  dispatch: (a: EditorAction) => void;
}

function HexInput({ value, onCommit }: { value: string; onCommit: (hex: string) => void }) {
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <input
      className="text-input hex-input"
      value={draft ?? value}
      maxLength={7}
      spellCheck={false}
      aria-label="十六进制颜色"
      onFocus={() => setDraft(value)}
      onChange={(e) => {
        setDraft(e.target.value);
        const hex = normalizeHex(e.target.value);
        if (hex && e.target.value.replace('#', '').length === 6) onCommit(hex);
      }}
      onBlur={() => setDraft(null)}
    />
  );
}

function ColorPicker({ value, onChange, label }: { value: string; onChange: (hex: string) => void; label: string }) {
  return (
    <div className="custom-color">
      <label className="color-well" style={{ background: value }}>
        <input type="color" value={value} onChange={(e) => onChange(e.target.value)} aria-label={label} />
      </label>
      <HexInput value={value} onCommit={onChange} />
    </div>
  );
}

function Swatches({ value, onPick }: { value: string | null; onPick: (hex: string) => void }) {
  return (
    <div className="swatches">
      {PRESET_COLORS.map((c) => (
        <button
          key={c.hex}
          type="button"
          className={`swatch${value === c.hex ? ' active' : ''}`}
          style={{ background: c.hex }}
          title={c.name}
          aria-label={c.name}
          aria-pressed={value === c.hex}
          onClick={() => onPick(c.hex)}
        />
      ))}
    </div>
  );
}

export function ColorPanel({ design, layer, dispatch }: Props) {
  const colors = usedColors(design);
  const [recolorFrom, setRecolorFrom] = useState<string | null>(null);
  const activeFrom = recolorFrom && colors.includes(recolorFrom) ? recolorFrom : null;

  const setLayerColor = (hex: string) =>
    layer && dispatch({ type: 'updateLayer', id: layer.id, patch: { color: hex }, coalesce: `${layer.id}:color` });

  const recolor = (to: string) => {
    if (!activeFrom) return;
    const hex = normalizeHex(to);
    if (!hex) return;
    dispatch({ type: 'replaceColor', from: activeFrom, to: hex, coalesce: 'recolor' });
    setRecolorFrom(hex);
  };

  return (
    <div className="panel">
      <h3 className="panel-title">配色</h3>
      {layer ? (
        <div className="field-group">
          <div className="field-label">
            <span>当前图层：{layer.name}</span>
          </div>
          <Swatches value={layer.color} onPick={setLayerColor} />
          <ColorPicker value={layer.color} onChange={setLayerColor} label="自定义图层颜色" />
        </div>
      ) : (
        <p className="empty">选择一个图层后可修改它的颜色。</p>
      )}

      <div className="field-group">
        <div className="field-label">
          <span>批量换色</span>
        </div>
        {colors.length === 0 ? (
          <p className="hint">设计中还没有颜色。</p>
        ) : (
          <>
            <p className="hint">先点选设计中使用的颜色，再选新颜色，所有同色图层会一起替换。</p>
            <div className="swatches">
              {colors.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`swatch${activeFrom === c ? ' active' : ''}`}
                  style={{ background: c }}
                  aria-label={`选择颜色 ${c}`}
                  aria-pressed={activeFrom === c}
                  onClick={() => setRecolorFrom(activeFrom === c ? null : c)}
                />
              ))}
            </div>
            {activeFrom && (
              <div className="recolor-box">
                <Swatches value={activeFrom} onPick={recolor} />
                <ColorPicker value={activeFrom} onChange={recolor} label="批量替换为自定义颜色" />
              </div>
            )}
          </>
        )}
      </div>

      <div className="field-group">
        <div className="field-label">
          <span>画布背景</span>
        </div>
        <div className="swatches">
          {BACKGROUND_PRESETS.map((bg) => (
            <button
              key={bg}
              type="button"
              className={`swatch${bg === 'transparent' ? ' transparent' : ''}${design.background === bg ? ' active' : ''}`}
              style={bg === 'transparent' ? undefined : { background: bg }}
              aria-label={bg === 'transparent' ? '透明背景' : `背景 ${bg}`}
              title={bg === 'transparent' ? '透明' : bg}
              aria-pressed={design.background === bg}
              onClick={() => dispatch({ type: 'setBackground', color: bg })}
            />
          ))}
        </div>
        <ColorPicker
          value={design.background === 'transparent' ? '#ffffff' : design.background}
          onChange={(hex) => dispatch({ type: 'setBackground', color: hex, coalesce: 'background' })}
          label="自定义背景颜色"
        />
      </div>
    </div>
  );
}
