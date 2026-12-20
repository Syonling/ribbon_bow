import { useCallback, useEffect, useReducer, useRef } from 'react';
import { createDesign } from '../model/factory';
import { editorReducer, initEditor, type EditorAction } from '../state/editorReducer';
import type { DesignStorage } from '../storage/localStore';
import { decodeDesign, readShareToken } from '../storage/shareLink';

const AUTOSAVE_DELAY = 300;

/**
 * 编辑器状态 + 自动保存 + 分享链接加载。
 * 带 coalesce 的动作会自动补上时间戳，以便合并连续修改为一个撤销步骤。
 */
export function useEditor(storage: DesignStorage, notify: (text: string, tone?: 'info' | 'error') => void) {
  // 记录启动时本地是否已有设计（用于打开分享链接时决定是否备份原设计）
  const hadStoredDesign = useRef<boolean | null>(null);
  const [state, rawDispatch] = useReducer(editorReducer, undefined, () => {
    const stored = storage.loadCurrent();
    hadStoredDesign.current = stored !== null;
    return initEditor(stored ?? createDesign());
  });

  const dispatch = useCallback((action: EditorAction) => {
    if ('coalesce' in action && action.coalesce && action.time === undefined) {
      rawDispatch({ ...action, time: Date.now() });
    } else {
      rawDispatch(action);
    }
  }, []);

  // 自动保存当前设计
  const latest = useRef(state.present);
  latest.current = state.present;
  useEffect(() => {
    const t = setTimeout(() => {
      if (!storage.saveCurrent(state.present)) notify('自动保存失败：浏览器存储不可用或已满', 'error');
    }, AUTOSAVE_DELAY);
    return () => clearTimeout(t);
  }, [state.present, storage, notify]);
  useEffect(() => {
    const flush = () => storage.saveCurrent(latest.current);
    window.addEventListener('pagehide', flush);
    return () => window.removeEventListener('pagehide', flush);
  }, [storage]);

  // 打开分享链接：把原来的当前设计存入“我的设计”，再载入分享的设计
  const handledShare = useRef(false);
  useEffect(() => {
    if (handledShare.current) return;
    handledShare.current = true;
    const token = readShareToken(window.location.hash);
    if (!token) return;
    const clearHash = () => history.replaceState(null, '', window.location.pathname + window.location.search);
    decodeDesign(token)
      .then((design) => {
        const previous = latest.current;
        const backup = hadStoredDesign.current === true && previous.layers.length > 0;
        if (backup) storage.upsertSaved(previous);
        rawDispatch({ type: 'load', design });
        clearHash();
        notify(backup ? '已打开分享的设计，原设计已存入「我的设计」' : '已打开分享的设计');
      })
      .catch((e: unknown) => {
        clearHash();
        notify(e instanceof Error ? e.message : '分享链接无效', 'error');
      });
  }, [storage, notify]);

  return { state, dispatch };
}
