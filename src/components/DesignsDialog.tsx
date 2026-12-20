import { useRef, useState } from 'react';
import { cloneDesign, createDesign } from '../model/factory';
import type { Design } from '../model/types';
import { DesignThumb } from '../render/DesignThumb';
import type { EditorAction } from '../state/editorReducer';
import { readDesignFile } from '../storage/fileIO';
import type { DesignStorage } from '../storage/localStore';
import { Icon } from './Icon';
import { Modal } from './Modal';

interface Props {
  design: Design;
  storage: DesignStorage;
  dispatch: (a: EditorAction) => void;
  notify: (text: string, tone?: 'info' | 'error') => void;
  onClose: () => void;
}

const contentKey = (d: Design) => JSON.stringify([d.name, d.background, d.layers]);

const formatTime = (t: number) =>
  new Date(t).toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });

export function DesignsDialog({ design, storage, dispatch, notify, onClose }: Props) {
  const [saved, setSaved] = useState(() => storage.listSaved());
  const fileRef = useRef<HTMLInputElement>(null);
  const refresh = () => setSaved(storage.listSaved());

  const savedSelf = saved.find((d) => d.id === design.id);
  const dirty = design.layers.length > 0 && (!savedSelf || contentKey(savedSelf) !== contentKey(design));

  const confirmLeave = () =>
    !dirty || window.confirm('当前设计有未保存到「我的设计」的修改，继续将替换画布内容。是否继续？');

  const save = (d: Design, message: string) => {
    if (storage.upsertSaved(d)) {
      refresh();
      notify(message);
      return true;
    }
    notify('保存失败：浏览器存储不可用或已满', 'error');
    return false;
  };

  const open = (d: Design, message: string) => {
    dispatch({ type: 'load', design: d });
    notify(message);
    onClose();
  };

  return (
    <Modal title="我的设计" onClose={onClose}>
      <section className="dialog-section">
        <div className="current-design">
          <DesignThumb design={design} size={64} />
          <div>
            <div className="design-name">{design.name}</div>
            <div className="design-meta">{dirty ? '有未保存的修改（已自动保存为草稿）' : savedSelf ? '已保存' : '空白设计'}</div>
          </div>
        </div>
        <div className="button-grid">
          <button type="button" className="btn primary" onClick={() => save(design, '已保存到「我的设计」')}>
            保存当前设计
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => {
              const copy = cloneDesign(design);
              if (save(copy, '已另存为副本，可在副本上修改配色')) open(copy, '已切换到副本');
            }}
          >
            <Icon name="copy" /> 另存为副本
          </button>
          <button type="button" className="btn" onClick={() => confirmLeave() && open(createDesign(), '已新建设计')}>
            <Icon name="plus" /> 新建（基础模板）
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => confirmLeave() && open(createDesign({ blank: true, name: '空白设计' }), '已新建空白设计')}
          >
            <Icon name="plus" /> 新建空白
          </button>
          <button type="button" className="btn" onClick={() => fileRef.current?.click()}>
            <Icon name="folder" /> 导入 JSON
          </button>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={async (e) => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (!file) return;
            try {
              const { design: imported, warnings } = await readDesignFile(file);
              if (!confirmLeave()) return;
              const fresh = cloneDesign(imported, imported.name);
              open(fresh, warnings.length ? `已导入（${warnings.join('；')}）` : `已导入「${fresh.name}」`);
            } catch (err) {
              notify(err instanceof Error ? err.message : '导入失败', 'error');
            }
          }}
        />
      </section>

      <section className="dialog-section">
        <h3 className="panel-title">
          已保存 <span className="count">{saved.length}</span>
        </h3>
        {saved.length === 0 && <p className="empty">还没有保存的设计。</p>}
        <ul className="saved-list">
          {saved.map((d) => (
            <li key={d.id} className={d.id === design.id ? 'active' : ''}>
              <DesignThumb design={d} size={52} />
              <div className="saved-text">
                <div className="design-name">{d.name}</div>
                <div className="design-meta">
                  {d.layers.length} 个图层 · {formatTime(d.updatedAt)}
                </div>
              </div>
              <div className="saved-actions">
                <button
                  type="button"
                  className="btn small"
                  onClick={() => (d.id === design.id || confirmLeave()) && open(d, `已打开「${d.name}」`)}
                >
                  打开
                </button>
                <button type="button" className="icon-btn" aria-label="复制设计" title="复制" onClick={() => save(cloneDesign(d), `已复制「${d.name}」`)}>
                  <Icon name="copy" />
                </button>
                <button
                  type="button"
                  className="icon-btn danger"
                  aria-label="删除设计"
                  title="删除"
                  onClick={() => {
                    if (!window.confirm(`确定删除「${d.name}」？`)) return;
                    storage.deleteSaved(d.id);
                    refresh();
                    notify('已删除');
                  }}
                >
                  <Icon name="trash" />
                </button>
              </div>
            </li>
          ))}
        </ul>
        {!storage.available && <p className="hint error">当前浏览器禁用了本地存储，设计无法保存。</p>}
      </section>
    </Modal>
  );
}
