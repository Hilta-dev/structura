import { describe, expect, it } from 'vitest';
import { buildTraceRows, shortenLine } from './traceRows';
import type { Step } from '../engine/types';

function stackStep(id: number, size: number, codeLine = 1): Step {
  return {
    id,
    codeLine,
    explanation: `step ${id}`,
    highlights: [],
    counters: { visited: 0, changes: 0 },
    view: {
      kind: 'stack',
      items: Array.from({ length: size }, (_, i) => ({ id: String(i), value: i })),
      capacity: 5,
    },
  };
}

function linkedListStep(
  id: number,
  head: string | null,
  ptrs?: { i: number | null; position: number | null },
  codeLine = 1,
): Step {
  const base: Step = {
    id,
    codeLine,
    explanation: `step ${id}`,
    highlights: [],
    counters: { visited: 0, changes: 0 },
    view: {
      kind: 'linkedList',
      head,
      nodes: head ? [{ id: head, data: 5, next: null }] : [],
      capacity: 8,
    },
  };
  if (!ptrs) return base;
  return {
    ...base,
    ptrs: { temp: null, prevNode: null, newNode: null, nextNode: null, ...ptrs },
    tempPath: [],
  } as Step;
}

const pseudo = ['push(data){', '  IF(top == size - 1) THEN', '  top = top + 1', '}'];

describe('buildTraceRows', () => {
  it('returns no rows for an empty step list', () => {
    expect(buildTraceRows([], 0, pseudo)).toEqual({ columns: [], rows: [] });
  });

  it('shows only the first row on the first step', () => {
    const steps = [stackStep(0, 0), stackStep(1, 1), stackStep(2, 2)];
    const table = buildTraceRows(steps, 0, pseudo);
    expect(table.columns).toEqual(['TOP', 'SIZE', 'CAPACITY']);
    expect(table.rows).toHaveLength(1);
    expect(table.rows[0].step).toBe(1);
    expect(table.rows[0].line).toBe(1);
    expect(table.rows[0].lineText).toBe('push(data){');
    expect(table.rows[0].cells.TOP.value).toBe('-1');
    expect(table.rows[0].cells.SIZE.value).toBe('0');
    expect(table.rows[0].cells.TOP.changed).toBe(false);
  });

  it('shows rows 1 to the current step in the middle', () => {
    const steps = [stackStep(0, 0), stackStep(1, 1), stackStep(2, 2)];
    const table = buildTraceRows(steps, 1, pseudo);
    expect(table.rows.map((r) => r.step)).toEqual([1, 2]);
    expect(table.rows[1].line).toBe(1);
  });

  it('shows all rows on the last step', () => {
    const steps = [stackStep(0, 0), stackStep(1, 1), stackStep(2, 2)];
    const table = buildTraceRows(steps, 2, pseudo);
    expect(table.rows.map((r) => r.step)).toEqual([1, 2, 3]);
  });

  it('marks a cell as changed when its value differs from the previous row', () => {
    const steps = [stackStep(0, 0), stackStep(1, 1), stackStep(2, 2)];
    const table = buildTraceRows(steps, 2, pseudo);
    expect(table.rows[1].cells.SIZE.value).toBe('1');
    expect(table.rows[1].cells.SIZE.changed).toBe(true);
    expect(table.rows[1].cells.TOP.changed).toBe(true);
    expect(table.rows[1].cells.CAPACITY.changed).toBe(false);
    expect(table.rows[2].cells.SIZE.value).toBe('2');
    expect(table.rows[2].cells.SIZE.changed).toBe(true);
  });

  it('shows "-" for a value that does not exist yet', () => {
    const steps = [linkedListStep(0, null), linkedListStep(1, '100')];
    const table = buildTraceRows(steps, 1, ['line one']);
    expect(table.rows[0].cells.HEAD.value).toBe('-');
    expect(table.rows[0].cells.TAIL.value).toBe('-');
    expect(table.rows[1].cells.HEAD.value).toBe('100');
    expect(table.rows[1].cells.HEAD.changed).toBe(true);
  });

  it('leaves out pointer columns that no step carries', () => {
    const steps = [linkedListStep(0, '100'), linkedListStep(1, '100')];
    const table = buildTraceRows(steps, 1, ['line one']);
    expect(table.columns).toEqual(['HEAD', 'TAIL', 'LENGTH']);
  });

  it('includes pointer columns when a step carries them and uses "-" when missing', () => {
    const steps = [
      linkedListStep(0, '100', { i: null, position: null }),
      linkedListStep(1, '100', { i: 1, position: null }),
    ];
    const table = buildTraceRows(steps, 1, ['line one']);
    expect(table.columns).toEqual(['HEAD', 'TAIL', 'LENGTH', 'i']);
    expect(table.rows[0].cells.i.value).toBe('-');
    expect(table.rows[1].cells.i.value).toBe('1');
    expect(table.rows[1].cells.i.changed).toBe(true);
  });

  it('handles an operation with only one step', () => {
    const steps = [stackStep(0, 2, 3)];
    const table = buildTraceRows(steps, 0, pseudo);
    expect(table.rows).toHaveLength(1);
    expect(table.rows[0].line).toBe(3);
    expect(table.rows[0].lineText).toBe('  top = top + 1');
  });

  it('clamps the current step to the available steps', () => {
    const steps = [stackStep(0, 0), stackStep(1, 1)];
    expect(buildTraceRows(steps, 99, pseudo).rows).toHaveLength(2);
    expect(buildTraceRows(steps, -5, pseudo).rows).toHaveLength(1);
  });

  it('shortens long pseudocode lines', () => {
    expect(shortenLine('short', 10)).toBe('short');
    expect(shortenLine('1234567890abcdef', 10)).toBe('123456789…');
  });
});
