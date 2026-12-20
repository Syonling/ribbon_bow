import type { ShapePath } from './types';

const TOKEN = /([MLCQSTHVZmlcqsthvzAa])|(-?\d*\.?\d+(?:e[-+]?\d+)?)/g;

function fmt(n: number): string {
  return String(Math.round(n * 1000) / 1000);
}

/**
 * 将只包含绝对坐标命令 (M L C Q S T H V Z) 的路径沿竖直中线做水平镜像：x → width - x。
 * 用于由“左半边”自动生成对称的“右半边”。
 */
export function mirrorPathX(d: string, width: number): string {
  const out: string[] = [];
  let cmd = '';
  let index = 0; // 当前命令内的参数序号
  for (const match of d.matchAll(TOKEN)) {
    const [, command, num] = match;
    if (command) {
      if (!/[MLCQSTHVZ]/.test(command)) {
        throw new Error(`mirrorPathX 仅支持绝对坐标命令 MLCQSTHVZ，遇到: ${command}`);
      }
      cmd = command;
      index = 0;
      out.push(command);
      continue;
    }
    const value = Number(num);
    let isX: boolean;
    if (cmd === 'H') isX = true;
    else if (cmd === 'V') isX = false;
    else isX = index % 2 === 0;
    out.push(isX ? fmt(width - value) : fmt(value));
    index += 1;
  }
  // 命令字母紧贴参数，参数之间用空格分隔
  return out.reduce((acc, t) => (acc && /\d$/.test(acc) && !/^[A-Z]/.test(t) ? `${acc} ${t}` : acc + t), '');
}

/** 由左半边的 base / detail 路径生成左右对称的完整路径列表。 */
export function symmetric(
  width: number,
  left: { base: string[]; detail?: string[] },
): ShapePath[] {
  const base = left.base.flatMap((d) => [d, mirrorPathX(d, width)]);
  const detail = (left.detail ?? []).flatMap((d) => [d, mirrorPathX(d, width)]);
  return [
    ...base.map((d) => ({ d, role: 'base' as const })),
    ...detail.map((d) => ({ d, role: 'detail' as const })),
  ];
}
