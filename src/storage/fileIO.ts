import { parseDesign, toExportJson } from '../model/validate';
import type { Design } from '../model/types';

export function safeFileName(name: string): string {
  const cleaned = name.replace(/[\\/:*?"<>|\s]+/g, '_').replace(/^_+|_+$/g, '');
  return cleaned || 'ribbon-bow';
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export function exportDesignJson(design: Design): void {
  downloadBlob(new Blob([toExportJson(design)], { type: 'application/json' }), `${safeFileName(design.name)}.json`);
}

export async function readDesignFile(file: File): Promise<{ design: Design; warnings: string[] }> {
  if (file.size > 2 * 1024 * 1024) throw new Error('文件过大（超过 2MB）');
  const text = await file.text();
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('无法解析 JSON 文件');
  }
  return parseDesign(data);
}
