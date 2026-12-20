import { useState } from 'react';
import type { Design } from '../model/types';
import { svgToPng } from '../render/exportPng';
import { designToSvg } from '../render/svgString';
import { downloadBlob, exportDesignJson, safeFileName } from '../storage/fileIO';
import { buildShareUrl } from '../storage/shareLink';
import { Icon } from './Icon';
import { Modal } from './Modal';

interface Props {
  design: Design;
  notify: (text: string, tone?: 'info' | 'error') => void;
  onClose: () => void;
}

const PNG_SIZES = [800, 1600, 2400];

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  }
}

export function ExportDialog({ design, notify, onClose }: Props) {
  const [size, setSize] = useState(1600);
  const [withBg, setWithBg] = useState(design.background !== 'transparent');
  const [busy, setBusy] = useState(false);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const base = safeFileName(design.name);
  const hasTransparentBg = design.background === 'transparent';

  const makePng = () => svgToPng(designToSvg(design, { size, background: withBg }), size);

  const run = async (task: () => Promise<void>) => {
    setBusy(true);
    try {
      await task();
    } catch (e) {
      notify(e instanceof Error ? e.message : '操作失败', 'error');
    } finally {
      setBusy(false);
    }
  };

  const pngFile = async () => new File([await makePng()], `${base}.png`, { type: 'image/png' });
  const canShareFiles =
    typeof navigator !== 'undefined' &&
    typeof navigator.canShare === 'function' &&
    navigator.canShare({ files: [new File([''], 'x.png', { type: 'image/png' })] });

  return (
    <Modal title="导出与分享" onClose={onClose}>
      <section className="dialog-section">
        <h3 className="panel-title">图片</h3>
        <div className="field-label">
          <span>PNG 尺寸</span>
        </div>
        <div className="segmented">
          {PNG_SIZES.map((s) => (
            <button key={s} type="button" className={s === size ? 'active' : ''} aria-pressed={s === size} onClick={() => setSize(s)}>
              {s}px
            </button>
          ))}
        </div>
        <label className="check-row">
          <input type="checkbox" checked={withBg && !hasTransparentBg} disabled={hasTransparentBg} onChange={(e) => setWithBg(e.target.checked)} />
          <span>{hasTransparentBg ? '背景为透明' : '包含背景色（取消则导出透明背景）'}</span>
        </label>
        <div className="button-grid">
          <button
            type="button"
            className="btn primary"
            disabled={busy}
            onClick={() => run(async () => { downloadBlob(await makePng(), `${base}.png`); notify('PNG 已导出'); })}
          >
            <Icon name="download" /> 导出 PNG
          </button>
          <button
            type="button"
            className="btn"
            disabled={busy}
            onClick={() => run(async () => {
              downloadBlob(new Blob([designToSvg(design, { size: 800, background: withBg })], { type: 'image/svg+xml' }), `${base}.svg`);
              notify('SVG 已导出');
            })}
          >
            <Icon name="download" /> 导出 SVG
          </button>
          {canShareFiles && (
            <button
              type="button"
              className="btn"
              disabled={busy}
              onClick={() => run(async () => {
                try {
                  await navigator.share({ files: [await pngFile()], title: design.name });
                } catch (e) {
                  if (e instanceof DOMException && e.name === 'AbortError') return;
                  throw e;
                }
              })}
            >
              <Icon name="share" /> 分享图片（可存到相册）
            </button>
          )}
        </div>
      </section>

      <section className="dialog-section">
        <h3 className="panel-title">设计数据</h3>
        <div className="button-grid">
          <button type="button" className="btn" onClick={() => { exportDesignJson(design); notify('JSON 已导出'); }}>
            <Icon name="download" /> 导出 JSON
          </button>
        </div>
        <p className="hint">JSON 文件可在「我的设计 → 导入 JSON」中恢复。</p>
      </section>

      <section className="dialog-section">
        <h3 className="panel-title">分享链接</h3>
        <p className="hint">设计参数编码在链接中，其他设备打开链接即可恢复此设计（无需登录）。</p>
        {!shareUrl ? (
          <button
            type="button"
            className="btn primary"
            disabled={busy}
            onClick={() => run(async () => setShareUrl(await buildShareUrl(design, window.location.origin + window.location.pathname)))}
          >
            <Icon name="share" /> 生成分享链接
          </button>
        ) : (
          <>
            <input className="text-input share-url" readOnly value={shareUrl} onFocus={(e) => e.target.select()} aria-label="分享链接" />
            <div className="button-grid">
              <button
                type="button"
                className="btn primary"
                onClick={async () => {
                  const ok = await copyText(shareUrl);
                  notify(ok ? '链接已复制' : '复制失败，请长按链接手动复制', ok ? 'info' : 'error');
                }}
              >
                <Icon name="copy" /> 复制链接
              </button>
              {typeof navigator.share === 'function' && (
                <button
                  type="button"
                  className="btn"
                  onClick={() => navigator.share({ title: design.name, url: shareUrl }).catch(() => undefined)}
                >
                  <Icon name="share" /> 系统分享
                </button>
              )}
            </div>
          </>
        )}
      </section>
    </Modal>
  );
}
