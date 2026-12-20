import { useCallback, useEffect, useMemo, useState } from 'react';
import { AssetLibrary } from './components/AssetLibrary';
import { ColorPanel } from './components/ColorPanel';
import { DesignsDialog } from './components/DesignsDialog';
import { ExportDialog } from './components/ExportDialog';
import { Header } from './components/Header';
import { Icon } from './components/Icon';
import { LayerList } from './components/LayerList';
import { PropertyPanel } from './components/PropertyPanel';
import { Toast } from './components/Toast';
import { useEditor } from './hooks/useEditor';
import { useMediaQuery } from './hooks/useMediaQuery';
import { useToast } from './hooks/useToast';
import { BowCanvas } from './render/BowCanvas';
import { createDesignStorage } from './storage/localStore';

type MobileTab = 'assets' | 'layers' | 'props' | 'colors';
const MOBILE_TABS: { id: MobileTab; label: string }[] = [
  { id: 'assets', label: '素材' },
  { id: 'layers', label: '图层' },
  { id: 'props', label: '属性' },
  { id: 'colors', label: '配色' },
];

const isTyping = (t: EventTarget | null) =>
  t instanceof HTMLElement && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable);

export default function App() {
  const storage = useMemo(() => createDesignStorage(), []);
  const { toast, notify } = useToast();
  const { state, dispatch } = useEditor(storage, notify);
  const isDesktop = useMediaQuery('(min-width: 900px)');
  const [tab, setTab] = useState<MobileTab>('assets');
  const [dialog, setDialog] = useState<'designs' | 'export' | null>(null);
  const [showGuides, setShowGuides] = useState(true);

  const design = state.present;
  const index = design.layers.findIndex((l) => l.id === state.selectedId);
  const selected = index >= 0 ? design.layers[index] : null;

  // 键盘快捷键（仅桌面端有意义，触屏端不依赖）
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (dialog) return;
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === 'z') {
        if (isTyping(e.target)) return;
        e.preventDefault();
        dispatch({ type: e.shiftKey ? 'redo' : 'undo' });
        return;
      }
      if (mod && e.key.toLowerCase() === 'y') {
        if (isTyping(e.target)) return;
        e.preventDefault();
        dispatch({ type: 'redo' });
        return;
      }
      if (isTyping(e.target) || !selected) return;
      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        dispatch({ type: 'removeLayer', id: selected.id });
      } else if (e.key === 'Escape') {
        dispatch({ type: 'select', id: null });
      } else if (mod && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        dispatch({ type: 'duplicateLayer', id: selected.id });
      } else if (e.key.startsWith('Arrow')) {
        e.preventDefault();
        const step = e.shiftKey ? 10 : 1;
        const dx = e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0;
        const dy = e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0;
        dispatch({ type: 'updateLayer', id: selected.id, patch: { x: selected.x + dx, y: selected.y + dy }, coalesce: `${selected.id}:nudge` });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dispatch, selected, dialog]);

  const onSelect = useCallback((id: string | null) => dispatch({ type: 'select', id }), [dispatch]);
  const onMove = useCallback(
    (id: string, x: number, y: number, key: string) => dispatch({ type: 'updateLayer', id, patch: { x, y }, coalesce: key }),
    [dispatch],
  );
  const onAdded = useCallback((name: string) => notify(`已添加「${name}」`), [notify]);

  const assets = <AssetLibrary dispatch={dispatch} onAdded={onAdded} />;
  const layers = <LayerList design={design} selectedId={state.selectedId} dispatch={dispatch} />;
  const props = (
    <PropertyPanel layer={selected} isTop={index === design.layers.length - 1} isBottom={index === 0} dispatch={dispatch} />
  );
  const colors = <ColorPanel design={design} layer={selected} dispatch={dispatch} />;

  const stage = (
    <section className="stage">
      <div className="canvas-frame">
        <BowCanvas design={design} selectedId={state.selectedId} showGuides={showGuides} onSelect={onSelect} onMove={onMove} />
      </div>
      <div className="stage-bar">
        <span className="stage-info">{selected ? `已选中：${selected.name}（可拖动）` : '点击部件选中图层'}</span>
        <button
          type="button"
          className={`toggle small${showGuides ? ' on' : ''}`}
          aria-pressed={showGuides}
          onClick={() => setShowGuides((v) => !v)}
        >
          <Icon name="grid" size={16} /> 中心参考线
        </button>
      </div>
    </section>
  );

  return (
    <div className={`app ${isDesktop ? 'desktop' : 'mobile'}`}>
      <Header
        design={design}
        canUndo={state.past.length > 0}
        canRedo={state.future.length > 0}
        dispatch={dispatch}
        onOpenDesigns={() => setDialog('designs')}
        onOpenExport={() => setDialog('export')}
      />
      {isDesktop ? (
        <main className="workspace">
          <aside className="sidebar">
            {assets}
            {layers}
          </aside>
          {stage}
          <aside className="sidebar">
            {props}
            {colors}
          </aside>
        </main>
      ) : (
        <main className="mobile-workspace">
          {stage}
          <nav className="tabbar" role="tablist">
            {MOBILE_TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                className={tab === t.id ? 'active' : ''}
                onClick={() => setTab(t.id)}
              >
                {t.label}
                {t.id === 'layers' && <span className="count">{design.layers.length}</span>}
              </button>
            ))}
          </nav>
          <div className="mobile-panel">
            {tab === 'assets' && assets}
            {tab === 'layers' && layers}
            {tab === 'props' && props}
            {tab === 'colors' && colors}
          </div>
        </main>
      )}
      {dialog === 'designs' && (
        <DesignsDialog design={design} storage={storage} dispatch={dispatch} notify={notify} onClose={() => setDialog(null)} />
      )}
      {dialog === 'export' && <ExportDialog design={design} notify={notify} onClose={() => setDialog(null)} />}
      <Toast toast={toast} />
    </div>
  );
}
