import { usePlaygroundStore } from '../store/usePlaygroundStore';
import { useLinkedListStore } from '../store/useLinkedListStore';
import type { StackView, QueueView } from '../engine/types';

export type StructureKind = 'linkedlist' | 'stack' | 'queue';

export type Snapshot = {
  structure: StructureKind;
  values: number[];
  lastOperation: string;
  stepNumber: number;
  totalSteps: number;
  highlightedLine: number;
  pseudocode: readonly string[];
  errorMessage: string | null;
};

/**
 * Build a compact snapshot of whatever is currently on-screen.
 * Called right before a chat message is sent.
 */
export function buildSnapshot(structure: StructureKind): Snapshot {
  if (structure === 'linkedlist') {
    const s = useLinkedListStore.getState();

    // Values: walk the linked list in order
    const values: number[] = [];
    let cur = s.listState.head;
    while (cur !== null) {
      const node = s.listState.nodes.find((n) => n.id === cur!);
      if (!node) break;
      values.push(node.data);
      cur = node.next;
    }

    const inWalkthrough = s.walkSteps.length > 0;
    const stepNumber  = inWalkthrough ? s.walkIndex + 1 : 0;
    const totalSteps  = inWalkthrough ? s.walkSteps.length : 0;
    const codeLine    = inWalkthrough
      ? (s.walkSteps[s.walkIndex]?.codeLine ?? -1)
      : -1;

    return {
      structure,
      values,
      lastOperation: s.message,
      stepNumber,
      totalSteps,
      highlightedLine: codeLine,
      pseudocode: s.pseudocode,
      errorMessage: inWalkthrough
        ? (s.walkSteps[s.walkIndex]?.error ?? null)
        : null,
    };
  }

  // Stack or Queue — both use usePlaygroundStore
  const pg = usePlaygroundStore.getState();
  const step = pg.steps[pg.currentStep];

  let values: number[] = [];
  let errorMessage: string | null = null;

  if (step) {
    if (step.view.kind === 'stack') {
      values = (step.view as StackView).items.map((i) => i.value);
    } else if (step.view.kind === 'queue') {
      values = (step.view as QueueView).items.map((i) => i.value);
    }
    errorMessage = step.error ?? null;
  }

  return {
    structure,
    values,
    lastOperation: step?.explanation ?? '',
    stepNumber:    pg.steps.length > 0 ? pg.currentStep + 1 : 0,
    totalSteps:    pg.steps.length,
    highlightedLine: step?.codeLine ?? -1,
    pseudocode:    pg.pseudocode,
    errorMessage,
  };
}

/** Human-readable one-liner for the "Seeing:" badge in the UI. */
export function snapshotSummary(snap: Snapshot): string {
  const name = snap.structure === 'linkedlist' ? 'Linked list'
    : snap.structure === 'stack' ? 'Stack'
    : 'Queue';
  const items = `${snap.values.length} item${snap.values.length !== 1 ? 's' : ''}`;
  const step  = snap.totalSteps > 0
    ? `, step ${snap.stepNumber} of ${snap.totalSteps}`
    : '';
  return `${name}, ${items}${step}`;
}
