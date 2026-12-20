import type { Design } from '../model/types';
import type { EditorAction } from '../state/editorReducer';
import { Icon } from './Icon';

interface Props {
  design: Design;
  canUndo: boolean;
  canRedo: boolean;
  dispatch: (a: EditorAction) => void;
  onOpenDesigns: () => void;
  onOpenExport: () => void;
}

export function Header({ design, canUndo, canRedo, dispatch, onOpenDesigns, onOpenExport }: Props) {
  return (
    <header className="app-header">
      <div className="brand">
        <img src="/favicon.svg" alt="" width={26} height={26} />
        <span>蝴蝶结设计器</span>
      </div>
      <input
        className="name-input"
        value={design.name}
        maxLength={60}
        aria-label="设计名称"
        onChange={(e) => dispatch({ type: 'rename', name: e.target.value, coalesce: 'rename' })}
        onBlur={(e) => !e.target.value.trim() && dispatch({ type: 'rename', name: '未命名设计' })}
      />
      <div className="header-actions">
        <button type="button" className="icon-btn" disabled={!canUndo} onClick={() => dispatch({ type: 'undo' })} aria-label="撤销" title="撤销 (Ctrl/⌘+Z)">
          <Icon name="undo" />
        </button>
        <button type="button" className="icon-btn" disabled={!canRedo} onClick={() => dispatch({ type: 'redo' })} aria-label="重做" title="重做 (Ctrl/⌘+Shift+Z)">
          <Icon name="redo" />
        </button>
        <button type="button" className="btn" onClick={onOpenDesigns} aria-label="我的设计">
          <Icon name="folder" />
          <span className="btn-label">我的设计</span>
        </button>
        <button type="button" className="btn primary" onClick={onOpenExport} aria-label="导出">
          <Icon name="download" />
          <span className="btn-label">导出</span>
        </button>
      </div>
    </header>
  );
}
