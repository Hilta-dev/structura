import { useEffect, useRef, useState } from 'react';
import { useLinkedListStore } from '../store/useLinkedListStore';
import {
  insertAtBeginning,
  insertAtEnd,
  insertAtPosition,
  deleteAtBeg,
  deleteAtEnd,
  deleteAtGivenPos,
  traverse,
  reserveIds,
} from '../engine/linkedList';
import type { LLState } from '../engine/linkedList';
import type { LinkedListView } from '../engine/types';
import {
  insertAtBeginningPseudocode,
  insertAtEndPseudocode,
  insertAtPositionPseudocode,
  deleteAtBegPseudocode,
  deleteAtEndPseudocode,
  deleteAtGivenPosPseudocode,
  traversePseudocode,
} from '../lessons/linkedListPseudocode';

const SPEED_OPTIONS = [0.5, 1, 2, 4];

// styles

const inputSt: React.CSSProperties = {
  background: 'var(--bg2)', border: '1px solid var(--border)',
  borderRadius: 'var(--r-sm)', color: 'var(--text)',
  fontSize: 12, padding: '4px 8px', outline: 'none', width: 90,
};

const posInputSt: React.CSSProperties = {
  ...inputSt, width: 60,
};

const dimLabel: React.CSSProperties = {
  fontSize: 10, fontWeight: 700, letterSpacing: '0.08em',
  textTransform: 'uppercase', color: 'var(--text-dim)', flexShrink: 0,
};

// value parsing

/** Parse "5, 8, 3" or "5 8 3" into [5, 8, 3]. Returns [] if no valid numbers. */
function parseValues(raw: string): number[] {
  return raw
    .split(/[\s,]+/)
    .map((s) => parseInt(s.trim(), 10))
    .filter((n) => !isNaN(n));
}

// multi-value walk builder

type LLStep = ReturnType<typeof insertAtBeginning>[number];

/**
 * Run fn(state, addr, v) for each value in `values`, chaining list states.
 * `addresses` are pre-reserved addresses (one per value, in typed order).
 * Returns a flat array of all steps with ids re-numbered sequentially.
 */
function chainSteps(
  base: LLState,
  capacity: number,
  values: number[],
  addresses: string[],
  fn: (state: LLState, cap: number, val: number, addr: string) => LLStep[],
): LLStep[] {
  let state = base;
  const all: LLStep[] = [];
  let globalId = 0;

  for (let k = 0; k < values.length; k++) {
    const steps = fn(state, capacity, values[k], addresses[k]);
    for (const s of steps) {
      all.push({ ...s, id: globalId++ });
    }
    // advance state from the last non-error step of this batch
    const last = steps[steps.length - 1];
    if (!last.error) {
      const view = last.view as LinkedListView;
      state = { head: view.head, nodes: view.nodes };
    }
  }
  return all;
}

// component

export default function LinkedListControls() {
  const [valInput, setValInput] = useState('');
  const [posInput, setPosInput] = useState('');

  const store         = useLinkedListStore();
  const committedList = useLinkedListStore((s) => s.committedList);
  const capacity      = useLinkedListStore((s) => s.capacity);
  const speed       = useLinkedListStore((s) => s.speed);
  const walkSteps   = useLinkedListStore((s) => s.walkSteps);
  const walkIndex   = useLinkedListStore((s) => s.walkIndex);
  const walkPlaying = useLinkedListStore((s) => s.walkPlaying);
  const walkStarted = useLinkedListStore((s) => s.walkStarted);

  const total = walkSteps.length;
  const atEnd = total === 0 || walkIndex >= total - 1;
  const active = walkStarted && total > 0;

  // auto-advance when playing
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (!walkPlaying) return;
    const ms = 1000 / speed;
    intervalRef.current = setInterval(() => store.walkNext(), ms);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [walkPlaying, speed, store]);

  // helpers

  /** Operations always start from the final committed list. */
  function getBase(): LLState {
    return committedList;
  }

  /** Count of nodes currently in the committed list. */
  function listLen(state: LLState): number {
    let n = 0, cur = state.head;
    while (cur !== null) {
      cur = state.nodes.find((nd) => nd.id === cur!)?.next ?? null;
      n++;
    }
    return n;
  }

  /** Show a one-step error walkthrough; the list and addresses stay unchanged. */
  function showError(message: string, pseudocode: readonly string[], label: string) {
    const errStep: LLStep = {
      id: 0, codeLine: 5,
      explanation: message, error: message,
      highlights: [], counters: { visited: 0, changes: 0 },
      tempPath: [],
      ptrs: { temp: null, prevNode: null, newNode: null, nextNode: null, i: null, position: null },
      view: { kind: 'linkedList', head: committedList.head, nodes: committedList.nodes, capacity },
    };
    store.startWalkthrough([errStep], pseudocode, label);
  }

  function runInsertHead() {
    const vals = parseValues(valInput);
    if (vals.length === 0) return;
    // Guard capacity before reserving addresses — failed ops must not consume addresses.
    if (listLen(getBase()) + vals.length > capacity) {
      showError('Not enough space in the list!', insertAtBeginningPseudocode, 'Insert at head');
      return;
    }
    // Pre-reserve addresses in typed order (first value → lowest address).
    const addrs = reserveIds(vals.length);
    // Insert from last to first so the final list reads left-to-right as typed.
    // The reversed value at index k uses address addrs[vals.length - 1 - k]
    // so that the first typed value still gets the first reserved address.
    const reversedVals  = [...vals].reverse();
    const reversedAddrs = [...addrs].reverse();
    const steps = chainSteps(getBase(), capacity, reversedVals, reversedAddrs,
      (state, cap, v, addr) => insertAtBeginning(state, cap, v, addr));
    store.startWalkthrough(steps, insertAtBeginningPseudocode, 'Insert at head');
    setValInput('');
  }

  function runInsertTail() {
    const vals = parseValues(valInput);
    if (vals.length === 0) return;
    if (listLen(getBase()) + vals.length > capacity) {
      showError('Not enough space in the list!', insertAtEndPseudocode, 'Insert at tail');
      return;
    }
    // Pre-reserve addresses in typed order; process in that same order.
    const addrs = reserveIds(vals.length);
    const steps = chainSteps(getBase(), capacity, vals, addrs,
      (state, cap, v, addr) => insertAtEnd(state, cap, v, addr));
    store.startWalkthrough(steps, insertAtEndPseudocode, 'Insert at tail');
    setValInput('');
  }

  function runInsertAtPos() {
    const vals = parseValues(valInput);
    const pos  = parseInt(posInput, 10);
    if (vals.length === 0) { store.startWalkthrough([], insertAtPositionPseudocode, 'Insert at position'); return; }
    if (isNaN(pos) || pos < 1) {
      // Show a plain error step without crashing; do NOT reserve addresses.
      const errStep: LLStep = {
        id: 0, codeLine: 5,
        explanation: 'Invalid position!', error: 'Invalid position!',
        highlights: [], counters: { visited: 0, changes: 0 },
        tempPath: [],
        ptrs: { temp: null, prevNode: null, newNode: null, nextNode: null, i: null, position: null },
        view: { kind: 'linkedList', head: committedList.head, nodes: committedList.nodes, capacity },
      };
      store.startWalkthrough([errStep], insertAtPositionPseudocode, 'Insert at position');
      return;
    }
    // Check position and capacity before reserving any addresses.
    if (pos > listLen(getBase())) {
      showError('Invalid position!', insertAtPositionPseudocode, 'Insert at position');
      return;
    }
    if (listLen(getBase()) + vals.length > capacity) {
      showError('Not enough space in the list!', insertAtPositionPseudocode, 'Insert at position');
      return;
    }
    // Pre-reserve addresses in typed order; each value slots in after the previous.
    const addrs = reserveIds(vals.length);
    // Chain: first value → pos, second → pos+1, third → pos+2, …
    let curPos = pos;
    let state  = getBase();
    const all: LLStep[] = [];
    let globalId = 0;
    for (let k = 0; k < vals.length; k++) {
      const steps = insertAtPosition(state, capacity, curPos, vals[k], addrs[k]);
      for (const s of steps) all.push({ ...s, id: globalId++ });
      const last = steps[steps.length - 1];
      if (!last.error) {
        const view = last.view as LinkedListView;
        state  = { head: view.head, nodes: view.nodes };
        curPos = curPos + 1; // next value goes after the node we just inserted
      }
    }
    store.startWalkthrough(all, insertAtPositionPseudocode, 'Insert at position');
    setValInput('');
    setPosInput('');
  }

  function runDeleteHead() {
    const steps = deleteAtBeg(getBase(), capacity);
    store.startWalkthrough(steps, deleteAtBegPseudocode, 'Delete head');
  }

  function runDeleteTail() {
    const steps = deleteAtEnd(getBase(), capacity);
    store.startWalkthrough(steps, deleteAtEndPseudocode, 'Delete tail');
  }

  function runDeleteAtPos() {
    const pos = parseInt(posInput, 10);
    if (isNaN(pos) || pos < 1) {
      const errStep: LLStep = {
        id: 0, codeLine: 5,
        explanation: 'Invalid position!', error: 'Invalid position!',
        highlights: [], counters: { visited: 0, changes: 0 },
        tempPath: [],
        ptrs: { temp: null, prevNode: null, newNode: null, nextNode: null, i: null, position: null },
        view: { kind: 'linkedList', head: committedList.head, nodes: committedList.nodes, capacity },
      };
      store.startWalkthrough([errStep], deleteAtGivenPosPseudocode, 'Delete at position');
      return;
    }
    const steps = deleteAtGivenPos(getBase(), capacity, pos);
    store.startWalkthrough(steps, deleteAtGivenPosPseudocode, 'Delete at position');
    setPosInput('');
  }

  function runTraverse() {
    const steps = traverse(getBase(), capacity);
    store.startWalkthrough(steps, traversePseudocode, 'Traverse');
  }

  function handlePlay() {
    if (atEnd) {
      store.walkGoTo(0);
      setTimeout(() => store.walkToggle(), 50);
    } else {
      store.walkToggle();
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>

      {/* Row 1: Insert operations */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
        <span style={dimLabel}>Insert</span>

        <input
          type="text"
          value={valInput}
          onChange={(e) => setValInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && runInsertHead()}
          placeholder="e.g. 5, 8, 3"
          style={inputSt}
        />

        <input
          type="number"
          value={posInput}
          onChange={(e) => setPosInput(e.target.value)}
          placeholder="pos"
          min={1}
          style={posInputSt}
        />

        <button className="btn-primary" onClick={runInsertHead}>Head</button>
        <button className="btn-primary" onClick={runInsertTail}>Tail</button>
        <button className="btn-primary" onClick={runInsertAtPos}>After position</button>
      </div>

      {/* Row 2: Delete operations + Traverse + Clear */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
        <span style={dimLabel}>Delete</span>

        <button className="btn-ghost" onClick={runDeleteHead}>Head</button>
        <button className="btn-ghost" onClick={runDeleteTail}>Tail</button>
        <button className="btn-ghost" onClick={runDeleteAtPos}>At position</button>

        <span style={{ width: 1, height: 18, background: 'var(--border)', flexShrink: 0 }} />

        <button className="btn-ghost" onClick={runTraverse}>Traverse</button>

        <button
          className="btn-ghost"
          style={{ color: 'var(--text-dim)', marginLeft: 'auto' }}
          onClick={() => { store.clear(); setValInput(''); setPosInput(''); }}
        >
          Clear
        </button>
      </div>

      {/* Time Machine bar — shown after first operation */}
      {active && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span style={dimLabel}>Time Machine</span>

          <button className="btn-icon" onClick={() => store.walkBack()} disabled={walkIndex === 0}
            title="Previous step">◀</button>

          <button
            className="btn-primary"
            onClick={handlePlay}
            disabled={total === 0 || atEnd}
            style={{ width: 28, height: 28, padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            title={walkPlaying ? 'Pause' : 'Play'}
          >
            {walkPlaying ? '⏸' : '▶'}
          </button>

          <button className="btn-icon" onClick={() => store.walkNext()} disabled={atEnd}
            title="Next step">▶|</button>

          <input
            type="range"
            min={0}
            max={Math.max(0, total - 1)}
            value={walkIndex}
            onChange={(e) => store.walkGoTo(Number(e.target.value))}
            className="tm-range"
            style={{ '--pct': total <= 1 ? '0%' : `${(walkIndex / (total - 1)) * 100}%` } as React.CSSProperties}
          />

          <span style={{ fontSize: 11, color: 'var(--text-muted)', flexShrink: 0, minWidth: 72, textAlign: 'right' }}>
            {total === 0 ? 'No steps' : `${walkIndex + 1} / ${total}`}
          </span>

          <select
            value={speed}
            onChange={(e) => store.setSpeed(Number(e.target.value))}
            style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 'var(--r-sm)', color: 'var(--text)', fontSize: 11, padding: '3px 6px', cursor: 'pointer' }}
          >
            {SPEED_OPTIONS.map((s) => <option key={s} value={s}>{s}×</option>)}
          </select>
        </div>
      )}
    </div>
  );
}
