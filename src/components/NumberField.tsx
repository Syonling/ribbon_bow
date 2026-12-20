import { useState } from 'react';

interface Props {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (value: number) => void;
}

/** 滑块 + 数字输入；数字框允许临时输入非法值（如空字符串），失焦时回显实际值。 */
export function NumberField({ label, value, min, max, step = 1, unit, onChange }: Props) {
  // 仅在输入框聚焦时保留草稿文本，其余时间始终显示真实数值（撤销/拖动后立即同步）
  const [draft, setDraft] = useState<string | null>(null);

  return (
    <div className="number-field">
      <label className="field-label">
        <span>{label}</span>
        <span className="number-input-wrap">
          <input
            type="number"
            inputMode="decimal"
            value={draft ?? String(value)}
            min={min}
            max={max}
            step={step}
            onFocus={() => setDraft(String(value))}
            onBlur={() => setDraft(null)}
            onChange={(e) => {
              setDraft(e.target.value);
              const n = Number(e.target.value);
              if (e.target.value !== '' && Number.isFinite(n)) onChange(n);
            }}
            aria-label={`${label}数值`}
          />
          {unit && <span className="unit">{unit}</span>}
        </span>
      </label>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={Math.min(max, Math.max(min, value))}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label={label}
      />
    </div>
  );
}
