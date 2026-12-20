import type { Design, LayerPatch } from '../model/types';
import { normalizeHex } from '../model/color';
import * as ops from './layerOps';

export const HISTORY_LIMIT = 100;
/** 同一 coalesce 键在该时间窗口内的连续修改合并为一步撤销（滑块拖动、画布拖拽） */
export const COALESCE_MS = 1200;

export interface EditorState {
  past: Design[];
  present: Design;
  future: Design[];
  selectedId: string | null;
  lastCoalesce: { key: string; time: number } | null;
}

export type EditorAction =
  | { type: 'load'; design: Design }
  | { type: 'select'; id: string | null }
  | { type: 'addLayer'; shapeId: string; color?: string }
  | { type: 'removeLayer'; id: string }
  | { type: 'duplicateLayer'; id: string }
  | { type: 'moveLayer'; id: string; direction: ops.MoveDirection }
  | { type: 'updateLayer'; id: string; patch: LayerPatch; coalesce?: string; time?: number }
  | { type: 'rename'; name: string; coalesce?: string; time?: number }
  | { type: 'setBackground'; color: string; coalesce?: string; time?: number }
  | { type: 'replaceColor'; from: string; to: string; coalesce?: string; time?: number }
  | { type: 'undo' }
  | { type: 'redo' };

export function initEditor(design: Design): EditorState {
  return { past: [], present: design, future: [], selectedId: null, lastCoalesce: null };
}

function commit(
  state: EditorState,
  next: Design,
  extra: Partial<EditorState> = {},
  coalesce?: { key: string; time: number },
): EditorState {
  if (next === state.present) return { ...state, ...extra };
  const stamped = { ...next, updatedAt: Date.now() };
  const merge =
    coalesce &&
    state.lastCoalesce &&
    state.lastCoalesce.key === coalesce.key &&
    coalesce.time - state.lastCoalesce.time < COALESCE_MS;
  return {
    ...state,
    ...extra,
    past: merge ? state.past : [...state.past, state.present].slice(-HISTORY_LIMIT),
    present: stamped,
    future: [],
    lastCoalesce: coalesce ?? null,
  };
}

function co(key: string | undefined, time: number | undefined) {
  return key ? { key, time: time ?? Date.now() } : undefined;
}

function fixSelection(state: EditorState): EditorState {
  if (state.selectedId && !state.present.layers.some((l) => l.id === state.selectedId)) {
    return { ...state, selectedId: null };
  }
  return state;
}

export function editorReducer(state: EditorState, action: EditorAction): EditorState {
  const d = state.present;
  switch (action.type) {
    case 'load':
      return initEditor(action.design);
    case 'select':
      return { ...state, selectedId: action.id, lastCoalesce: null };
    case 'addLayer': {
      const { design, layer } = ops.addLayer(d, action.shapeId, action.color ? { color: action.color } : {});
      return commit(state, design, { selectedId: layer.id });
    }
    case 'removeLayer': {
      const index = d.layers.findIndex((l) => l.id === action.id);
      const design = ops.removeLayer(d, action.id);
      const neighbour = design.layers[Math.min(index, design.layers.length - 1)];
      return commit(state, design, {
        selectedId: state.selectedId === action.id ? (neighbour?.id ?? null) : state.selectedId,
      });
    }
    case 'duplicateLayer': {
      const { design, layer } = ops.duplicateLayer(d, action.id);
      return commit(state, design, layer ? { selectedId: layer.id } : {});
    }
    case 'moveLayer':
      return commit(state, ops.moveLayer(d, action.id, action.direction));
    case 'updateLayer':
      return commit(state, ops.updateLayer(d, action.id, action.patch), {}, co(action.coalesce, action.time));
    case 'rename': {
      const name = action.name.slice(0, 60);
      return commit(state, name === d.name ? d : { ...d, name }, {}, co(action.coalesce, action.time));
    }
    case 'setBackground': {
      const color = action.color === 'transparent' ? 'transparent' : normalizeHex(action.color);
      if (!color || color === d.background) return state;
      return commit(state, { ...d, background: color }, {}, co(action.coalesce, action.time));
    }
    case 'replaceColor':
      return commit(state, ops.replaceColor(d, action.from, action.to), {}, co(action.coalesce, action.time));
    case 'undo': {
      if (!state.past.length) return state;
      const previous = state.past[state.past.length - 1];
      return fixSelection({
        ...state,
        past: state.past.slice(0, -1),
        present: previous,
        future: [state.present, ...state.future],
        lastCoalesce: null,
      });
    }
    case 'redo': {
      if (!state.future.length) return state;
      const [next, ...rest] = state.future;
      return fixSelection({
        ...state,
        past: [...state.past, state.present],
        present: next,
        future: rest,
        lastCoalesce: null,
      });
    }
  }
}
