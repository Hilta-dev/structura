//caption part — pure logic helpers for StepCaption (no React, fully testable)

import type { Step, StackView, QueueView, LinkedListView } from '../engine/types';
import type { LLPointers } from '../engine/linkedList';

// operation name

/**
 * Derive a human-readable operation name from the first pseudocode line.
 * e.g. "push(data){"  → "Push"
 *      "procedure IS_EMPTY(stack)" → "IS_EMPTY"
 *      "DISPLAY …" → falls back to firstWord of step explanation
 */
export function inferOperationName(
  pseudocode: readonly string[],
  fallback: string,
): string {
  if (pseudocode.length === 0) return fallback;
  const first = pseudocode[0].trim();

  // matches "funcName(" at start, e.g. "push(data){"
  const funcMatch = first.match(/^([A-Za-z_][A-Za-z0-9_]*)\s*\(/);
  if (funcMatch) {
    const name = funcMatch[1];
    // capitalise first letter for readability
    return name.charAt(0).toUpperCase() + name.slice(1);
  }

  // matches "procedure NAME(" or "procedure NAME" at start
  const procMatch = first.match(/^procedure\s+([A-Za-z_][A-Za-z0-9_]*)/i);
  if (procMatch) return procMatch[1].toUpperCase();

  return fallback;
}

// chip data

export type Chip = { label: string; value: string };

/** Chips for the Stack tab, derived from the current step's StackView. */
export function stackChips(step: Step): Chip[] {
  if (step.view.kind !== 'stack') return [];
  const v = step.view as StackView;
  const top = v.items.length - 1;
  return [
    { label: 'TOP',      value: String(top) },
    { label: 'SIZE',     value: String(v.items.length) },
    { label: 'CAPACITY', value: String(v.capacity) },
  ];
}

/** Chips for the Queue tab, derived from the current step's QueueView. */
export function queueChips(step: Step): Chip[] {
  if (step.view.kind !== 'queue') return [];
  const v = step.view as QueueView;
  return [
    { label: 'FRONT',    value: String(v.front) },
    { label: 'REAR',     value: String(v.rear) },
    { label: 'SIZE',     value: String(v.items.length) },
    { label: 'CAPACITY', value: String(v.capacity) },
  ];
}

/**
 * Chips for the Linked-list tab.
 *
 * Shows: STEP (passed separately), HEAD (address of head node), TAIL (address
 * of last node), LENGTH, and — when the current step carries them — i and
 * position from the pointer variables.
 *
 * @param step       The current LLStep (typed as Step for compatibility).
 * @param stepNum    1-based step number within the walkthrough.
 * @param total      Total steps in the walkthrough.
 */
export function linkedListChips(step: Step, stepNum?: number, total?: number): Chip[] {
  if (step.view.kind !== 'linkedList') return [];
  const v = step.view as LinkedListView;

  // Walk the list in order to find head and tail nodes
  const headNode = v.nodes.find((n) => n.id === v.head);
  let tailNode = headNode;
  if (headNode) {
    let cur = headNode;
    while (cur.next !== null) {
      const next = v.nodes.find((n) => n.id === cur.next!);
      if (!next) break;
      cur = next;
    }
    tailNode = cur;
  }

  // Addresses: node IDs are address strings ("100", "200", …)
  const headAddr = headNode ? headNode.id : 'null';
  const tailAddr = tailNode ? tailNode.id : 'null';
  const length   = v.nodes.length;

  const chips: Chip[] = [];

  if (stepNum !== undefined && total !== undefined) {
    chips.push({ label: 'STEP', value: `${stepNum} / ${total}` });
  }

  chips.push(
    { label: 'HEAD',   value: headAddr },
    { label: 'TAIL',   value: tailAddr },
    { label: 'LENGTH', value: String(length) },
  );

  // Read ptrs if present (LLStep carries them)
  const ptrs = (step as { ptrs?: LLPointers }).ptrs;
  if (ptrs) {
    if (ptrs.i !== null)        chips.push({ label: 'i',        value: String(ptrs.i) });
    if (ptrs.position !== null) chips.push({ label: 'position', value: String(ptrs.position) });
  }

  return chips;
}
