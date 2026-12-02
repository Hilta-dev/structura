import { beforeEach, describe, expect, it } from 'vitest';
import { buildSnapshot, snapshotSummary } from './buildSnapshot';
import { usePlaygroundStore } from '../store/usePlaygroundStore';
import { useLinkedListStore } from '../store/useLinkedListStore';
import { _resetAddresses } from '../store/useLinkedListStore';
import type { Step } from '../engine/types';

// helpers

function makeStackStep(id: number, codeLine: number, items: { id: string; value: number }[], error?: string): Step {
  return {
    id,
    codeLine,
    explanation: `step ${id}`,
    highlights:  [],
    counters:    { visited: 0, changes: 0 },
    ...(error !== undefined ? { error } : {}),
    view: { kind: 'stack', items, capacity: 5 },
  };
}

function makeQueueStep(id: number, codeLine: number, items: { id: string; value: number }[]): Step {
  return {
    id,
    codeLine,
    explanation: `queue step ${id}`,
    highlights:  [],
    counters:    { visited: 0, changes: 0 },
    view:        { kind: 'queue', items, front: 0, rear: items.length - 1, capacity: 5 },
  };
}

// reset stores before each test

beforeEach(() => {
  usePlaygroundStore.setState({ steps: [], pseudocode: [], capacity: 8, currentStep: 0, isPlaying: false, speed: 1 });
  useLinkedListStore.setState({
    listState:      { head: null, nodes: [] },
    capacity:       8,
    speed:          1,
    pseudocode:     [],
    operationLabel: '',
    message:        '',
    highlights:     [],
    findHighlight:  null,
    traverseResult: '',
    findResult:     '',
    walkSteps:      [],
    walkIndex:      0,
    walkBase:       null,
    walkPlaying:    false,
    walkStarted:    false,
  });
  _resetAddresses();
});

// stack snapshots

describe('buildSnapshot – stack', () => {
  it('returns empty values when no steps are loaded', () => {
    const snap = buildSnapshot('stack');
    expect(snap.structure).toBe('stack');
    expect(snap.values).toEqual([]);
    expect(snap.stepNumber).toBe(0);
    expect(snap.totalSteps).toBe(0);
    expect(snap.highlightedLine).toBe(-1);
    expect(snap.errorMessage).toBeNull();
  });

  it('extracts values from the current stack step', () => {
    const items = [{ id: '1', value: 10 }, { id: '2', value: 20 }];
    const steps = [makeStackStep(0, 1, items), makeStackStep(1, 2, items)];
    usePlaygroundStore.getState().loadSteps(steps, ['push(data){', '}']);
    usePlaygroundStore.setState({ currentStep: 1 });

    const snap = buildSnapshot('stack');
    expect(snap.values).toEqual([10, 20]);
    expect(snap.stepNumber).toBe(2);
    expect(snap.totalSteps).toBe(2);
    expect(snap.highlightedLine).toBe(2);
    expect(snap.pseudocode).toEqual(['push(data){', '}']);
  });

  it('reports errorMessage when the current step has an error', () => {
    const items: { id: string; value: number }[] = [];
    const steps = [
      makeStackStep(0, 1, items),
      makeStackStep(1, 3, items, 'stack overflow'),
    ];
    usePlaygroundStore.getState().loadSteps(steps, []);
    usePlaygroundStore.setState({ currentStep: 1 });

    const snap = buildSnapshot('stack');
    expect(snap.errorMessage).toBe('stack overflow');
  });

  it('returns null errorMessage when the current step has no error', () => {
    const steps = [makeStackStep(0, 1, [{ id: '1', value: 5 }])];
    usePlaygroundStore.getState().loadSteps(steps, []);

    const snap = buildSnapshot('stack');
    expect(snap.errorMessage).toBeNull();
  });

  it('stepNumber is 1-based', () => {
    const steps = [makeStackStep(0, 1, []), makeStackStep(1, 2, [])];
    usePlaygroundStore.getState().loadSteps(steps, []);
    usePlaygroundStore.setState({ currentStep: 0 });

    const snap = buildSnapshot('stack');
    expect(snap.stepNumber).toBe(1);
  });
});

// queue snapshots

describe('buildSnapshot – queue', () => {
  it('extracts values from the current queue step', () => {
    const items = [{ id: 'a', value: 3 }, { id: 'b', value: 7 }];
    const steps = [makeQueueStep(0, 1, items)];
    usePlaygroundStore.getState().loadSteps(steps, []);

    const snap = buildSnapshot('queue');
    expect(snap.structure).toBe('queue');
    expect(snap.values).toEqual([3, 7]);
  });

  it('returns empty values when queue is empty', () => {
    const steps = [makeQueueStep(0, 1, [])];
    usePlaygroundStore.getState().loadSteps(steps, []);

    const snap = buildSnapshot('queue');
    expect(snap.values).toEqual([]);
  });
});

// linked list snapshots

describe('buildSnapshot – linkedlist', () => {
  it('returns empty values for an empty list', () => {
    const snap = buildSnapshot('linkedlist');
    expect(snap.structure).toBe('linkedlist');
    expect(snap.values).toEqual([]);
    expect(snap.stepNumber).toBe(0);
    expect(snap.totalSteps).toBe(0);
  });

  it('extracts values in linked-list order', () => {
    // Build a list: 10 → 20 → 30
    useLinkedListStore.setState({
      listState: {
        head: 'n1',
        nodes: [
          { id: 'n1', data: 10, next: 'n2' },
          { id: 'n2', data: 20, next: 'n3' },
          { id: 'n3', data: 30, next: null },
        ],
      },
    });

    const snap = buildSnapshot('linkedlist');
    expect(snap.values).toEqual([10, 20, 30]);
  });

  it('reports walkthrough step info when a walkthrough is active', () => {
    // Minimal walkthrough step
    const walkStep = {
      id:          0,
      codeLine:    2,
      explanation: 'Set newNode.next = head.',
      highlights:  [],
      counters:    { visited: 0, changes: 0 },
      tempPath:    [] as string[],
      ptrs:        { temp: null, prevNode: null, newNode: null, nextNode: null, i: null, position: null },
      view: {
        kind:     'linkedList' as const,
        head:     null,
        nodes:    [],
        capacity: 8,
      },
    };
    useLinkedListStore.setState({
      walkSteps:  [walkStep, walkStep],
      walkIndex:  1,
      pseudocode: ['INSERT_HEAD(data){', '  newNode.next = head', '}'],
    });

    const snap = buildSnapshot('linkedlist');
    expect(snap.stepNumber).toBe(2);
    expect(snap.totalSteps).toBe(2);
    expect(snap.highlightedLine).toBe(2);
    expect(snap.pseudocode).toEqual(['INSERT_HEAD(data){', '  newNode.next = head', '}']);
  });

  it('reports walkthrough errorMessage', () => {
    const walkStep = {
      id:          0,
      codeLine:    1,
      explanation: 'List is full.',
      error:       'list full',
      highlights:  [],
      counters:    { visited: 0, changes: 0 },
      tempPath:    [] as string[],
      ptrs:        { temp: null, prevNode: null, newNode: null, nextNode: null, i: null, position: null },
      view: { kind: 'linkedList' as const, head: null, nodes: [], capacity: 8 },
    };
    useLinkedListStore.setState({ walkSteps: [walkStep], walkIndex: 0 });

    const snap = buildSnapshot('linkedlist');
    expect(snap.errorMessage).toBe('list full');
  });
});

// snapshotSummary

describe('snapshotSummary', () => {
  it('formats a stack summary with step info', () => {
    const summary = snapshotSummary({
      structure:       'stack',
      values:          [1, 2, 3],
      lastOperation:   '',
      stepNumber:      2,
      totalSteps:      5,
      highlightedLine: 1,
      pseudocode:      [],
      errorMessage:    null,
    });
    expect(summary).toBe('Stack, 3 items, step 2 of 5');
  });

  it('omits step info when no steps are loaded', () => {
    const summary = snapshotSummary({
      structure:       'queue',
      values:          [42],
      lastOperation:   '',
      stepNumber:      0,
      totalSteps:      0,
      highlightedLine: -1,
      pseudocode:      [],
      errorMessage:    null,
    });
    expect(summary).toBe('Queue, 1 item');
  });

  it('uses singular "item" for exactly one value', () => {
    const summary = snapshotSummary({
      structure:       'linkedlist',
      values:          [99],
      lastOperation:   '',
      stepNumber:      0,
      totalSteps:      0,
      highlightedLine: -1,
      pseudocode:      [],
      errorMessage:    null,
    });
    expect(summary).toBe('Linked list, 1 item');
  });

  it('shows "0 items" for an empty structure', () => {
    const summary = snapshotSummary({
      structure:       'stack',
      values:          [],
      lastOperation:   '',
      stepNumber:      0,
      totalSteps:      0,
      highlightedLine: -1,
      pseudocode:      [],
      errorMessage:    null,
    });
    expect(summary).toBe('Stack, 0 items');
  });
});
