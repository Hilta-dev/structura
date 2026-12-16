import { create } from 'zustand';
import {
  _resetId,
  _nextAddressValue,
  _setNextAddress,
  insertAtBeginning,
  insertAtEnd,
  insertAfterPosition,
  deleteAtBeginning,
  deleteAtEnd,
  deleteAtPosition,
  traverse,
  find,
} from '../engine/linkedList';
import type { LLState } from '../engine/linkedList';
import type { LinkedListView } from '../engine/types';
import {
  insertAtBeginningPseudocode,
  insertAtEndPseudocode,
  insertAfterPositionPseudocode,
  deleteAtBeginningPseudocode,
  deleteAtEndPseudocode,
  deleteAtPositionPseudocode,
  traversePseudocode,
  findPseudocode,
} from '../lessons/linkedListPseudocode';

// address helpers
// Node IDs are address strings ("100", "200", …) so conversion is trivial.
// The map / reset API is kept for backward compatibility with existing tests.
const _addressMap: Map<string, number> = new Map();

export function _resetAddresses(): void {
  _addressMap.clear();
  _resetId(); // also reset the engine's address counter
}

export function getAddress(nodeId: string): number {
  const n = parseInt(nodeId, 10);
  if (!isNaN(n)) return n;
  return _addressMap.get(nodeId) ?? 0;
}

export function getAddressMap(): ReadonlyMap<string, number> {
  return _addressMap;
}

// localStorage

const LS_KEY = 'structura-ll';

type Persisted = {
  head:        string | null;
  nodes:       Array<{ id: string; data: number; next: string | null }>;
  nextAddress: number;
};

function saveToStorage(list: LLState, nextAddr: number): void {
  try {
    const payload: Persisted = {
      head:        list.head,
      nodes:       list.nodes,
      nextAddress: nextAddr,
    };
    localStorage.setItem(LS_KEY, JSON.stringify(payload));
  } catch { /* ignore */ }
}

function loadFromStorage(): { list: LLState; nextAddress: number } | null {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return null;
    const p = JSON.parse(raw) as Persisted;
    if (!Array.isArray(p.nodes) || typeof p.nextAddress !== 'number') return null;
    return {
      list: { head: p.head ?? null, nodes: p.nodes },
      nextAddress: p.nextAddress,
    };
  } catch { return null; }
}

function clearStorage(): void {
  try { localStorage.removeItem(LS_KEY); } catch { /* ignore */ }
}

// initial state from localStorage

const EMPTY: LLState = { head: null, nodes: [] };

function loadInitial(): LLState {
  const saved = loadFromStorage();
  if (saved) {
    _setNextAddress(saved.nextAddress);
    return saved.list;
  }
  return EMPTY;
}

// types

type LLStep = ReturnType<typeof insertAtBeginning>[number];

type LLStoreState = {
  /** The scene renders this — changes with every walkthrough step. */
  listState: LLState;
  /**
   * The final committed list after the last successful operation.
   * This is what new operations start from, and what shows when idle.
   */
  committedList: LLState;
  capacity: number;
  speed: number;
  pseudocode: readonly string[];
  operationLabel: string;
  message: string;
  highlights: string[];
  findHighlight: string | null;
  traverseResult: string;
  findResult: string;
  walkSteps: LLStep[];
  walkIndex: number;
  /** Pre-walk list snapshot — kept so Replay can restart from the same place. */
  walkBase: LLState | null;
  walkPlaying: boolean;
  /** True once the user has navigated at least to step 1. */
  walkStarted: boolean;
};

type LLStoreActions = {
  setCapacity: (cap: number) => void;
  setSpeed: (speed: number) => void;
  clear: () => void;
  example: () => void;
  doInsertAtBeginning: (data: number) => void;
  doInsertAtEnd: (data: number) => void;
  doInsertAfterPosition: (position: number, data: number) => void;
  doDeleteAtBeginning: () => void;
  doDeleteAtEnd: () => void;
  doDeleteAtPosition: (position: number) => void;
  doTraverse: () => void;
  doFind: (x: number) => void;
  startWalkthrough: (steps: LLStep[], pseudocode: readonly string[], label: string) => void;
  startInsertHeadWalkthrough: (data: number) => void;
  walkGoTo: (index: number) => void;
  walkNext: () => void;
  walkBack: () => void;
  walkPause: () => void;
  walkToggle: () => void;
};

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined'
    && typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

// helpers

const WALK_OFF: Pick<
  LLStoreState,
  'walkSteps' | 'walkIndex' | 'walkBase' | 'walkPlaying' | 'walkStarted'
> = {
  walkSteps:   [],
  walkIndex:   0,
  walkBase:    null,
  walkPlaying: false,
  walkStarted: false,
};

export function selectWalkNewNodeId(s: LLStoreState): string | null {
  return s.walkSteps.length > 1 ? s.walkSteps[1].highlights[0] ?? null : null;
}

function assignAddresses(state: LLState): void {
  state.nodes.forEach((n) => getAddress(n.id));
}

function applyFinal(
  steps: LLStep[],
  pseudocode: readonly string[],
): Partial<LLStoreState> {
  const last = steps[steps.length - 1];
  const v = last.view as LinkedListView;
  return {
    listState:  { head: v.head, nodes: v.nodes },
    pseudocode,
    message:    last.error ?? last.explanation,
    highlights: [],
    findHighlight: null,
    traverseResult: '',
    findResult: '',
    ...WALK_OFF,
  };
}

function showStep(
  steps: LLStep[],
  index: number,
  pseudocode: readonly string[],
): Partial<LLStoreState> {
  const s = steps[index];
  const v = s.view as LinkedListView;
  return {
    walkIndex: index,
    listState: { head: v.head, nodes: v.nodes },
    pseudocode,
    message:   s.error ?? s.explanation,
    highlights: [],
    findHighlight: null,
    traverseResult: '',
    findResult: '',
  };
}

// store

const _initial = loadInitial();

export const useLinkedListStore = create<LLStoreState & LLStoreActions>((set, get) => ({
  listState:     _initial,
  committedList: _initial,
  capacity:      8,
  speed:         1,
  pseudocode:    [],
  operationLabel: '',
  message:       '',
  highlights:    [],
  findHighlight: null,
  traverseResult: '',
  findResult:    '',
  ...WALK_OFF,

  setCapacity: (cap) => {
    _resetAddresses();
    clearStorage();
    set({
      capacity:      cap,
      listState:     EMPTY,
      committedList: EMPTY,
      pseudocode:    [],
      operationLabel: '',
      message:       '',
      highlights:    [],
      findHighlight: null,
      traverseResult: '',
      findResult:    '',
      ...WALK_OFF,
    });
  },

  setSpeed: (speed) => set({ speed }),

  clear: () => {
    _resetAddresses();
    clearStorage();
    set({
      listState:     EMPTY,
      committedList: EMPTY,
      pseudocode:    [],
      operationLabel: '',
      message:       '',
      highlights:    [],
      findHighlight: null,
      traverseResult: '',
      findResult:    '',
      ...WALK_OFF,
    });
  },

  example: () => {
    _resetAddresses();
    const cap = get().capacity;
    let state = EMPTY;
    for (const v of [5, 2, 8]) {
      const steps = insertAtEnd(state, cap, v);
      const last = steps[steps.length - 1];
      const view = last.view as LinkedListView;
      if (!last.error) state = { head: view.head, nodes: view.nodes };
    }
    assignAddresses(state);
    saveToStorage(state, _nextAddressValue());
    set({
      listState:     state,
      committedList: state,
      pseudocode:    insertAtEndPseudocode,
      message:       'Example loaded: 5 → 2 → 8',
      highlights:    [],
      findHighlight: null,
      traverseResult: '',
      findResult:    '',
      ...WALK_OFF,
    });
  },

  doInsertAtBeginning: (data) => {
    const { committedList, capacity } = get();
    const steps = insertAtBeginning(committedList, capacity, data);
    const last = steps[steps.length - 1];
    if (!last.error) assignAddresses(last.view as LinkedListView);
    const result = applyFinal(steps, insertAtBeginningPseudocode);
    if (!last.error) {
      const committed = result.listState!;
      saveToStorage(committed, _nextAddressValue());
      set({ ...result, committedList: committed });
    } else {
      set(result);
    }
  },

  doInsertAtEnd: (data) => {
    const { committedList, capacity } = get();
    const steps = insertAtEnd(committedList, capacity, data);
    const last = steps[steps.length - 1];
    if (!last.error) assignAddresses(last.view as LinkedListView);
    const result = applyFinal(steps, insertAtEndPseudocode);
    if (!last.error) {
      const committed = result.listState!;
      saveToStorage(committed, _nextAddressValue());
      set({ ...result, committedList: committed });
    } else {
      set(result);
    }
  },

  doInsertAfterPosition: (position, data) => {
    const { committedList, capacity } = get();
    const steps = insertAfterPosition(committedList, capacity, position, data);
    const last = steps[steps.length - 1];
    if (!last.error) assignAddresses(last.view as LinkedListView);
    const result = applyFinal(steps, insertAfterPositionPseudocode);
    if (!last.error) {
      const committed = result.listState!;
      saveToStorage(committed, _nextAddressValue());
      set({ ...result, committedList: committed });
    } else {
      set(result);
    }
  },

  doDeleteAtBeginning: () => {
    const { committedList, capacity } = get();
    const steps = deleteAtBeginning(committedList, capacity);
    const last = steps[steps.length - 1];
    const result = applyFinal(steps, deleteAtBeginningPseudocode);
    if (!last.error) {
      const committed = result.listState!;
      saveToStorage(committed, _nextAddressValue());
      set({ ...result, committedList: committed });
    } else {
      set(result);
    }
  },

  doDeleteAtEnd: () => {
    const { committedList, capacity } = get();
    const steps = deleteAtEnd(committedList, capacity);
    const last = steps[steps.length - 1];
    const result = applyFinal(steps, deleteAtEndPseudocode);
    if (!last.error) {
      const committed = result.listState!;
      saveToStorage(committed, _nextAddressValue());
      set({ ...result, committedList: committed });
    } else {
      set(result);
    }
  },

  doDeleteAtPosition: (position) => {
    const { committedList, capacity } = get();
    const steps = deleteAtPosition(committedList, capacity, position);
    const last = steps[steps.length - 1];
    const result = applyFinal(steps, deleteAtPositionPseudocode);
    if (!last.error) {
      const committed = result.listState!;
      saveToStorage(committed, _nextAddressValue());
      set({ ...result, committedList: committed });
    } else {
      set(result);
    }
  },

  doTraverse: () => {
    const { committedList, capacity } = get();
    const steps = traverse(committedList, capacity);
    const last = steps[steps.length - 1];
    const v = last.view as LinkedListView;
    let result = '';
    if (!last.error) {
      const parts: string[] = [];
      let cur = v.head;
      while (cur !== null) {
        const node = v.nodes.find((n) => n.id === cur!);
        if (!node) break;
        parts.push(String(node.data));
        cur = node.next;
      }
      result = parts.join(' → ');
    }
    const visitedIds = !last.error ? v.nodes.map((n) => n.id) : [];
    set({
      ...applyFinal(steps, traversePseudocode),
      highlights:     visitedIds,
      traverseResult: result,
    });
  },

  doFind: (x) => {
    const { committedList, capacity } = get();
    const steps = find(committedList, capacity, x);
    const last = steps[steps.length - 1];
    const tempPath = (last as { tempPath?: string[] }).tempPath ?? [];
    const isFound = !last.error && last.explanation.includes('Found at position');
    const foundNodeId = isFound ? tempPath[tempPath.length - 1] : null;
    const findResult = last.error
      ? ''
      : isFound
      ? last.explanation
      : 'Not found';
    set({
      ...applyFinal(steps, findPseudocode),
      highlights:    tempPath,
      findHighlight: foundNodeId,
      findResult,
    });
  },

  startWalkthrough: (steps, pseudocode, label) => {
    const { committedList } = get();
    if (steps.length === 0) return;

    // Determine committed result: last step's view if not an error
    const last = steps[steps.length - 1];
    let committed = committedList;
    if (!last.error) {
      const v = last.view as LinkedListView;
      committed = { head: v.head, nodes: v.nodes };
      assignAddresses(committed);
      saveToStorage(committed, _nextAddressValue());
    }

    set({
      walkSteps:    steps,
      walkBase:     committedList,
      walkPlaying:  !last.error && !prefersReducedMotion(),
      walkStarted:  true,
      committedList: committed,
      operationLabel: label,
      ...showStep(steps, 0, pseudocode),
    });
  },

  startInsertHeadWalkthrough: (data) => {
    const { committedList, capacity } = get();
    const steps = insertAtBeginning(committedList, capacity, data);
    const last = steps[steps.length - 1];
    let committed = committedList;
    if (!last.error) {
      const v = last.view as LinkedListView;
      committed = { head: v.head, nodes: v.nodes };
      assignAddresses(committed);
      saveToStorage(committed, _nextAddressValue());
    }
    set({
      walkSteps:    steps,
      walkBase:     committedList,
      walkPlaying:  !last.error && !prefersReducedMotion(),
      walkStarted:  true,
      committedList: committed,
      operationLabel: 'Insert at head',
      ...showStep(steps, 0, insertAtBeginningPseudocode),
    });
  },

  walkGoTo: (index) => {
    const { walkSteps, pseudocode } = get();
    if (walkSteps.length === 0) return;
    const i = Math.max(0, Math.min(index, walkSteps.length - 1));
    set({
      ...showStep(walkSteps, i, pseudocode),
      walkStarted: true,
      walkPlaying: false,
    });
  },

  walkNext: () => {
    const { walkSteps, walkIndex, walkPlaying, pseudocode } = get();
    if (walkSteps.length === 0) return;
    const nextIndex = Math.min(walkIndex + 1, walkSteps.length - 1);
    const atEnd = nextIndex === walkSteps.length - 1;
    set({
      ...showStep(walkSteps, nextIndex, pseudocode),
      walkStarted: true,
      walkPlaying: atEnd ? false : walkPlaying,
    });
  },

  walkBack: () => get().walkGoTo(get().walkIndex - 1),

  walkPause: () => set({ walkPlaying: false }),

  walkToggle: () => {
    const { walkSteps, walkIndex, walkPlaying } = get();
    if (walkSteps.length === 0) return;
    if (walkPlaying) { set({ walkPlaying: false }); return; }
    if (walkIndex >= walkSteps.length - 1) get().walkGoTo(0);
    set({ walkPlaying: true, walkStarted: true });
  },
}));
