const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

export function isHexColor(value: unknown): value is string {
  return typeof value === 'string' && HEX.test(value.trim());
}

/** 规范化为小写 6 位十六进制，非法时返回 null */
export function normalizeHex(value: string): string | null {
  let v = value.trim();
  if (!v.startsWith('#')) v = `#${v}`;
  if (!HEX.test(v)) return null;
  v = v.toLowerCase();
  if (v.length === 4) v = `#${v[1]}${v[1]}${v[2]}${v[2]}${v[3]}${v[3]}`;
  return v;
}

/** amount ∈ [-1,1]：负数加深（混合黑色），正数提亮（混合白色） */
export function shade(hex: string, amount: number): string {
  const n = normalizeHex(hex) ?? '#000000';
  const target = amount < 0 ? 0 : 255;
  const t = Math.min(1, Math.abs(amount));
  const parts = [1, 3, 5].map((i) => {
    const c = parseInt(n.slice(i, i + 2), 16);
    return Math.round(c + (target - c) * t)
      .toString(16)
      .padStart(2, '0');
  });
  return `#${parts.join('')}`;
}

/** 预设色卡：常见丝带颜色 */
export const PRESET_COLORS: { hex: string; name: string }[] = [
  { hex: '#e8507a', name: '玫粉' },
  { hex: '#c73866', name: '深玫' },
  { hex: '#b02a58', name: '莓红' },
  { hex: '#f7a1b8', name: '樱花粉' },
  { hex: '#fcd5df', name: '浅粉' },
  { hex: '#d7263d', name: '正红' },
  { hex: '#8e1b2e', name: '酒红' },
  { hex: '#f26b38', name: '橘红' },
  { hex: '#f7b733', name: '金黄' },
  { hex: '#fbe38e', name: '奶黄' },
  { hex: '#c9a227', name: '香槟金' },
  { hex: '#8fc93a', name: '草绿' },
  { hex: '#3c8d5f', name: '墨绿' },
  { hex: '#a8d8c8', name: '薄荷' },
  { hex: '#4ecdc4', name: '湖蓝' },
  { hex: '#9cc9f0', name: '天蓝' },
  { hex: '#2f6fb2', name: '宝蓝' },
  { hex: '#1f2f5c', name: '藏青' },
  { hex: '#b8a1e3', name: '薰衣草' },
  { hex: '#7a4fa3', name: '紫罗兰' },
  { hex: '#ffffff', name: '纯白' },
  { hex: '#f3ede2', name: '米白' },
  { hex: '#a7a9ac', name: '银灰' },
  { hex: '#2b2b2b', name: '黑色' },
];

export const BACKGROUND_PRESETS = ['transparent', '#ffffff', '#fff7f9', '#f4f1ec', '#eef3f8', '#2b2b2b'];
