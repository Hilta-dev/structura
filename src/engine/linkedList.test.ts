import { beforeEach, describe, expect, it } from 'vitest';
import {
  _resetId,
  reserveIds,
  insertAtBeginning,
  insertAtEnd,
  insertAtPosition,
  deleteAtBeg,
  deleteAtEnd,
  deleteAtGivenPos,
  traverse,
  find,
} from './linkedList';
import type { LLState, LLStep } from './linkedList';
import type { LinkedListView } from './types';
import {
  insertAtBeginningPseudocode,
  insertAtEndPseudocode,
  insertAtPositionPseudocode,
  deleteAtBegPseudocode,
  deleteAtEndPseudocode,
  deleteAtGivenPosPseudocode,
  traversePseudocode,
  findPseudocode,
} from '../lessons/linkedListPseudocode';

function llView(step: { view: unknown }): LinkedListView {
  return step.view as LinkedListView;
}

/** Walk the linked list from head and return data values in order. */
function dataOrder(view: LinkedListView): number[] {
  const result: number[] = [];
  let cur = view.head;
  while (cur !== null) {
    const node = view.nodes.find((n) => n.id === cur!);
    if (!node) break;
    result.push(node.data);
    cur = node.next;
  }
  return result;
}

/** Collect the node IDs (address strings) in linked order. */
function idsInOrder(view: LinkedListView): string[] {
  const result: string[] = [];
  let cur = view.head;
  while (cur !== null) {
    result.push(cur);
    const node = view.nodes.find((n) => n.id === cur!);
    if (!node) break;
    cur = node.next;
  }
  return result;
}

const EMPTY: LLState = { head: null, nodes: [] };

beforeEach(() => {
  _resetId();
});

// ─── build helper ─────────────────────────────────────────────────────────────

function buildList(values: number[], capacity = 8): LLState {
  let state = EMPTY;
  for (const v of values) {
    const steps = insertAtEnd(state, capacity, v);
    const last = steps[steps.length - 1];
    state = { head: llView(last).head, nodes: llView(last).nodes };
  }
  return state;
}

// ─── address model ────────────────────────────────────────────────────────────

describe('address model', () => {
  it('first node gets address 100', () => {
    const steps = insertAtBeginning(EMPTY, 8, 42);
    const last = steps[steps.length - 1];
    const v = llView(last);
    expect(v.head).toBe('100');
  });

  it('addresses increment by 100 for each new node', () => {
    const state = buildList([5, 2, 8]);
    const v: LinkedListView = { kind: 'linkedList', head: state.head, nodes: state.nodes, capacity: 8 };
    expect(idsInOrder(v)).toEqual(['100', '200', '300']);
  });

  it('addresses are never reused after a delete', () => {
    // build [5, 2, 8] → ids 100, 200, 300
    let state = buildList([5, 2, 8]);
    // delete head (100); next insert should be 400, not 100
    const delSteps = deleteAtBeg(state, 8);
    state = { head: llView(delSteps[delSteps.length - 1]).head, nodes: llView(delSteps[delSteps.length - 1]).nodes };
    const insSteps = insertAtEnd(state, 8, 99);
    const last = llView(insSteps[insSteps.length - 1]);
    const ids = idsInOrder(last);
    expect(ids).not.toContain('100');
    expect(ids[ids.length - 1]).toBe('400');
  });

  it('node.next holds the address string of the next node (or null)', () => {
    const state = buildList([5, 2, 8]);
    const node5 = state.nodes.find((n) => n.id === '100')!;
    const node2 = state.nodes.find((n) => n.id === '200')!;
    expect(node5.next).toBe('200');
    expect(node2.next).toBe('300');
  });

  it('last node next is null', () => {
    const state = buildList([5, 2, 8]);
    const last = state.nodes.find((n) => n.id === '300')!;
    expect(last.next).toBeNull();
  });

  it('addresses across separate _resetId calls restart at 100', () => {
    insertAtEnd(EMPTY, 8, 1);
    _resetId();
    const steps = insertAtEnd(EMPTY, 8, 1);
    expect(llView(steps[steps.length - 1]).head).toBe('100');
  });
});

// ─── insertAtBeginning ────────────────────────────────────────────────────────

describe('insertAtBeginning', () => {
  it('on empty list: head is the new node, next is null, length 1', () => {
    const steps = insertAtBeginning(EMPTY, 8, 42);
    const last = steps[steps.length - 1];
    const v = llView(last);
    expect(v.head).not.toBeNull();
    expect(v.nodes).toHaveLength(1);
    expect(v.nodes[0].data).toBe(42);
    expect(v.nodes[0].next).toBeNull();
  });

  it('inserting 5, then 2, then 8 gives order 8 → 2 → 5 from head', () => {
    let state = EMPTY;
    for (const v of [5, 2, 8]) {
      const steps = insertAtBeginning(state, 8, v);
      const last = steps[steps.length - 1];
      state = { head: llView(last).head, nodes: llView(last).nodes };
    }
    expect(dataOrder({ kind: 'linkedList', head: state.head, nodes: state.nodes, capacity: 8 })).toEqual([8, 2, 5]);
  });

  it('list is full: returns "List is full!" error and list unchanged', () => {
    const full = buildList([1, 2, 3], 3);
    const steps = insertAtBeginning(full, 3, 99);
    const last = steps[steps.length - 1];
    expect(last.error).toBe('List is full!');
    expect(llView(last).nodes).toHaveLength(3);
  });

  it('assigns sequential step ids starting at 0', () => {
    const steps = insertAtBeginning(EMPTY, 8, 1);
    steps.forEach((s, i) => expect(s.id).toBe(i));
  });

  it('pseudocode line 1 starts with DISPLAY', () => {
    expect(insertAtBeginningPseudocode.length).toBeGreaterThan(0);
    expect(insertAtBeginningPseudocode[0]).toContain('DISPLAY');
  });

  it('pseudocode has exactly 4 lines', () => {
    expect(insertAtBeginningPseudocode).toHaveLength(4);
  });

  it('ptrs.newNode is set on every step', () => {
    const steps = insertAtBeginning(EMPTY, 8, 42);
    // all non-error steps carry a newNode pointer
    steps.filter((s) => !s.error).forEach((s) => {
      expect(s.ptrs.newNode).not.toBeNull();
    });
  });

  it('single-node insert: new node is head, next is null', () => {
    const steps = insertAtBeginning(EMPTY, 8, 7);
    const last = llView(steps[steps.length - 1]);
    expect(last.head).toBe(last.nodes[0].id);
    expect(last.nodes[0].next).toBeNull();
  });
});

// ─── insertAtEnd ──────────────────────────────────────────────────────────────

describe('insertAtEnd', () => {
  it('on empty list: head is the new node', () => {
    const steps = insertAtEnd(EMPTY, 8, 7);
    const last = steps[steps.length - 1];
    const v = llView(last);
    expect(v.head).not.toBeNull();
    expect(v.nodes).toHaveLength(1);
    expect(v.nodes[0].data).toBe(7);
  });

  it('inserting 5, 2, 8 gives order 5 → 2 → 8 from head', () => {
    let state = EMPTY;
    for (const v of [5, 2, 8]) {
      const steps = insertAtEnd(state, 8, v);
      const last = steps[steps.length - 1];
      state = { head: llView(last).head, nodes: llView(last).nodes };
    }
    expect(dataOrder({ ...state, kind: 'linkedList', capacity: 8 })).toEqual([5, 2, 8]);
  });

  it('list is full: returns "List is full!" error and list unchanged', () => {
    const full = buildList([1, 2], 2);
    const steps = insertAtEnd(full, 2, 99);
    const last = steps[steps.length - 1];
    expect(last.error).toBe('List is full!');
    expect(llView(last).nodes).toHaveLength(2);
  });

  it('tempPath for [5, 2, 8] lists all three node ids in order', () => {
    _resetId();
    let state = EMPTY;
    const s1 = insertAtEnd(state, 8, 5);
    state = { head: llView(s1[s1.length - 1]).head, nodes: llView(s1[s1.length - 1]).nodes };
    const s2 = insertAtEnd(state, 8, 2);
    state = { head: llView(s2[s2.length - 1]).head, nodes: llView(s2[s2.length - 1]).nodes };
    const s3 = insertAtEnd(state, 8, 8);
    state = { head: llView(s3[s3.length - 1]).head, nodes: llView(s3[s3.length - 1]).nodes };

    const s4 = insertAtEnd(state, 8, 99);
    const lastStep = s4[s4.length - 1] as { tempPath: string[] };
    for (const id of ['100', '200', '300']) {
      expect(lastStep.tempPath).toContain(id);
    }
  });

  it('assigns sequential step ids starting at 0', () => {
    const steps = insertAtEnd(EMPTY, 8, 1);
    steps.forEach((s, i) => expect(s.id).toBe(i));
  });

  it('pseudocode line 1 is "newNode = 400"', () => {
    expect(insertAtEndPseudocode[0]).toBe('newNode = 400');
  });

  it('pseudocode has IF(head == NULL) at line 5', () => {
    expect(insertAtEndPseudocode[4]).toContain('IF');
    expect(insertAtEndPseudocode[4]).toContain('head == NULL');
  });

  it('ptrs.newNode is populated on every step', () => {
    const steps = insertAtEnd(EMPTY, 8, 7);
    steps.filter((s) => !s.error).forEach((s) => {
      expect(s.ptrs.newNode).not.toBeNull();
    });
  });
});

// ─── insertAtPosition ─────────────────────────────────────────────────────────

describe('insertAtPosition', () => {
  it('[5, 2, 8], insertAtPosition(2, 7) gives [5, 2, 7, 8]', () => {
    const state = buildList([5, 2, 8]);
    const steps = insertAtPosition(state, 8, 2, 7);
    const last = steps[steps.length - 1];
    expect(dataOrder(llView(last))).toEqual([5, 2, 7, 8]);
  });

  it('[5, 2, 8], insertAtPosition(3, 7) gives [5, 2, 8, 7]', () => {
    const state = buildList([5, 2, 8]);
    const steps = insertAtPosition(state, 8, 3, 7);
    const last = steps[steps.length - 1];
    expect(dataOrder(llView(last))).toEqual([5, 2, 8, 7]);
  });

  it('[5, 2, 8], insertAtPosition(1, 7) gives [5, 7, 2, 8]', () => {
    const state = buildList([5, 2, 8]);
    const steps = insertAtPosition(state, 8, 1, 7);
    const last = steps[steps.length - 1];
    expect(dataOrder(llView(last))).toEqual([5, 7, 2, 8]);
  });

  it('[5, 2, 8], position 0: "Invalid position!" and list unchanged', () => {
    const state = buildList([5, 2, 8]);
    const steps = insertAtPosition(state, 8, 0, 99);
    const last = steps[steps.length - 1];
    expect(last.error).toBe('Invalid position!');
    expect(llView(last).nodes).toHaveLength(3);
  });

  it('[5, 2, 8], position 4: "Invalid position!" and list unchanged', () => {
    const state = buildList([5, 2, 8]);
    const steps = insertAtPosition(state, 8, 4, 99);
    const last = steps[steps.length - 1];
    expect(last.error).toBe('Invalid position!');
    expect(llView(last).nodes).toHaveLength(3);
  });

  it('empty list: "Invalid position!"', () => {
    const steps = insertAtPosition(EMPTY, 8, 1, 5);
    const last = steps[steps.length - 1];
    expect(last.error).toBe('Invalid position!');
  });

  it('list is full: returns "List is full!" error', () => {
    const full = buildList([1, 2, 3], 3);
    const steps = insertAtPosition(full, 3, 2, 99);
    const last = steps[steps.length - 1];
    expect(last.error).toBe('List is full!');
    expect(llView(last).nodes).toHaveLength(3);
  });

  it('assigns sequential step ids starting at 0', () => {
    const state = buildList([1, 2]);
    const steps = insertAtPosition(state, 8, 1, 5);
    steps.forEach((s, i) => expect(s.id).toBe(i));
  });

  it('pseudocode line 1 is "newNode = 400"', () => {
    expect(insertAtPositionPseudocode[0]).toBe('newNode = 400');
  });

  it('pseudocode line 2 is "i = 1"', () => {
    expect(insertAtPositionPseudocode[1]).toBe('i = 1');
  });

  it('tempPath walks to the target position', () => {
    const state = buildList([5, 2, 8]);
    const steps = insertAtPosition(state, 8, 2, 7);
    const last = steps[steps.length - 1] as { tempPath: string[] };
    expect(last.tempPath.length).toBeGreaterThanOrEqual(2);
  });

  it('ptrs.i and ptrs.position are set during walk', () => {
    const state = buildList([5, 2, 8]);
    const steps = insertAtPosition(state, 8, 2, 7);
    // some mid-walk step should have i and position set
    const withI = steps.filter((s) => s.ptrs.i !== null);
    expect(withI.length).toBeGreaterThan(0);
    const withPos = steps.filter((s) => s.ptrs.position !== null);
    expect(withPos.length).toBeGreaterThan(0);
  });
});

// ─── deleteAtBeg ──────────────────────────────────────────────────────────────

describe('deleteAtBeg', () => {
  it('[5, 2, 8, 9]: result is [2, 8, 9]', () => {
    const state = buildList([5, 2, 8, 9]);
    const steps = deleteAtBeg(state, 8);
    const last = steps[steps.length - 1];
    expect(dataOrder(llView(last))).toEqual([2, 8, 9]);
  });

  it('empty list: "List is empty!" error', () => {
    const steps = deleteAtBeg(EMPTY, 8);
    const last = steps[steps.length - 1];
    expect(last.error).toBe('List is empty!');
  });

  it('single-node list: head becomes null, nodes empty', () => {
    const state = buildList([42]);
    const steps = deleteAtBeg(state, 8);
    const last = llView(steps[steps.length - 1]);
    expect(last.head).toBeNull();
    expect(last.nodes).toHaveLength(0);
  });

  it('assigns sequential step ids starting at 0', () => {
    const state = buildList([1]);
    const steps = deleteAtBeg(state, 8);
    steps.forEach((s, i) => expect(s.id).toBe(i));
  });

  it('pseudocode starts with IF(head == NULL)', () => {
    expect(deleteAtBegPseudocode[0]).toContain('IF(head == NULL)');
  });

  it('pseudocode has exactly 7 lines', () => {
    expect(deleteAtBegPseudocode).toHaveLength(7);
  });

  it('line 6 of pseudocode is "temp = free"', () => {
    expect(deleteAtBegPseudocode[5]).toContain('temp = free');
  });

  it('ptrs.temp is set on the temp = head step', () => {
    const state = buildList([5, 2]);
    const steps = deleteAtBeg(state, 8);
    const tempStep = steps.find((s) => s.codeLine === 4);
    expect(tempStep?.ptrs.temp).toBe('100');
  });
});

// ─── deleteAtEnd ──────────────────────────────────────────────────────────────

describe('deleteAtEnd', () => {
  it('[5, 2, 8, 9]: result is [5, 2, 8]', () => {
    const state = buildList([5, 2, 8, 9]);
    const steps = deleteAtEnd(state, 8);
    const last = steps[steps.length - 1];
    expect(dataOrder(llView(last))).toEqual([5, 2, 8]);
  });

  it('one-node list: head becomes null', () => {
    const state = buildList([42]);
    const steps = deleteAtEnd(state, 8);
    const last = steps[steps.length - 1];
    expect(llView(last).head).toBeNull();
    expect(llView(last).nodes).toHaveLength(0);
  });

  it('two-node list: only the first node remains', () => {
    const state = buildList([10, 20]);
    const steps = deleteAtEnd(state, 8);
    const last = llView(steps[steps.length - 1]);
    expect(last.nodes).toHaveLength(1);
    expect(last.nodes[0].data).toBe(10);
  });

  it('empty list: "List is empty!" error', () => {
    const steps = deleteAtEnd(EMPTY, 8);
    const last = steps[steps.length - 1];
    expect(last.error).toBe('List is empty!');
  });

  it('assigns sequential step ids starting at 0', () => {
    const state = buildList([1, 2]);
    const steps = deleteAtEnd(state, 8);
    steps.forEach((s, i) => expect(s.id).toBe(i));
  });

  it('pseudocode line 1 contains IF(head == NULL)', () => {
    expect(deleteAtEndPseudocode[0]).toContain('IF(head == NULL)');
  });

  it('pseudocode has exactly 15 lines', () => {
    expect(deleteAtEndPseudocode).toHaveLength(15);
  });

  it('ptrs.prevNode is set during the WHILE walk', () => {
    const state = buildList([5, 2, 8]);
    const steps = deleteAtEnd(state, 8);
    const prevSteps = steps.filter((s) => s.ptrs.prevNode !== null);
    expect(prevSteps.length).toBeGreaterThan(0);
  });
});

// ─── deleteAtGivenPos ─────────────────────────────────────────────────────────

describe('deleteAtGivenPos', () => {
  it('[5, 2, 8, 9], deleteAtGivenPos(3): result is [5, 2, 9]', () => {
    const state = buildList([5, 2, 8, 9]);
    const steps = deleteAtGivenPos(state, 8, 3);
    const last = steps[steps.length - 1];
    expect(dataOrder(llView(last))).toEqual([5, 2, 9]);
  });

  it('[5, 2, 8, 9], deleteAtGivenPos(1): result is [2, 8, 9]', () => {
    const state = buildList([5, 2, 8, 9]);
    const steps = deleteAtGivenPos(state, 8, 1);
    const last = steps[steps.length - 1];
    expect(dataOrder(llView(last))).toEqual([2, 8, 9]);
  });

  it('[5, 2, 8, 9], deleteAtGivenPos(4): result is [5, 2, 8]', () => {
    const state = buildList([5, 2, 8, 9]);
    const steps = deleteAtGivenPos(state, 8, 4);
    const last = steps[steps.length - 1];
    expect(dataOrder(llView(last))).toEqual([5, 2, 8]);
  });

  it('[5, 2, 8, 9], position 0: "Invalid position!" and list unchanged', () => {
    const state = buildList([5, 2, 8, 9]);
    const steps = deleteAtGivenPos(state, 8, 0);
    const last = steps[steps.length - 1];
    expect(last.error).toBe('Invalid position!');
    expect(llView(last).nodes).toHaveLength(4);
  });

  it('[5, 2, 8, 9], position 5: "Invalid position!" and list unchanged', () => {
    const state = buildList([5, 2, 8, 9]);
    const steps = deleteAtGivenPos(state, 8, 5);
    const last = steps[steps.length - 1];
    expect(last.error).toBe('Invalid position!');
    expect(llView(last).nodes).toHaveLength(4);
  });

  it('empty list: "List is empty!" error', () => {
    const steps = deleteAtGivenPos(EMPTY, 8, 1);
    const last = steps[steps.length - 1];
    expect(last.error).toBe('List is empty!');
  });

  it('single-node list, position 1: list becomes empty', () => {
    const state = buildList([42]);
    const steps = deleteAtGivenPos(state, 8, 1);
    const last = llView(steps[steps.length - 1]);
    expect(last.head).toBeNull();
    expect(last.nodes).toHaveLength(0);
  });

  it('assigns sequential step ids starting at 0', () => {
    const state = buildList([1, 2, 3]);
    const steps = deleteAtGivenPos(state, 8, 2);
    steps.forEach((s, i) => expect(s.id).toBe(i));
  });

  it('pseudocode line 1 is "temp = head"', () => {
    expect(deleteAtGivenPosPseudocode[0]).toBe('temp = head');
  });

  it('pseudocode has 19 lines', () => {
    expect(deleteAtGivenPosPseudocode).toHaveLength(19);
  });

  it('pseudocode line 2 contains "i = 1"', () => {
    expect(deleteAtGivenPosPseudocode[1]).toContain('i = 1');
  });

  it('ptrs.nextNode is set when pointing to the node to delete', () => {
    const state = buildList([5, 2, 8]);
    const steps = deleteAtGivenPos(state, 8, 2);
    const withNext = steps.filter((s) => s.ptrs.nextNode !== null);
    expect(withNext.length).toBeGreaterThan(0);
  });
});

// ─── traverse ─────────────────────────────────────────────────────────────────

describe('traverse', () => {
  it('[5, 2, 8, 9]: view still shows full list; tempPath has 4 ids', () => {
    const state = buildList([5, 2, 8, 9]);
    const steps = traverse(state, 8);
    const last = steps[steps.length - 1] as { tempPath: string[] };
    expect(dataOrder(llView(steps[steps.length - 1]))).toEqual([5, 2, 8, 9]);
    expect(last.tempPath).toHaveLength(4);
  });

  it('empty list: "List is empty!" error', () => {
    const steps = traverse(EMPTY, 8);
    const last = steps[steps.length - 1];
    expect(last.error).toBe('List is empty!');
  });

  it('single-node list: traverses once then exits', () => {
    const state = buildList([7]);
    const steps = traverse(state, 8);
    expect(dataOrder(llView(steps[steps.length - 1]))).toEqual([7]);
    const last = steps[steps.length - 1] as { tempPath: string[] };
    expect(last.tempPath).toHaveLength(1);
  });

  it('assigns sequential step ids starting at 0', () => {
    const state = buildList([1, 2]);
    const steps = traverse(state, 8);
    steps.forEach((s, i) => expect(s.id).toBe(i));
  });

  it('pseudocode line 6 contains "DISPLAY temp -> data"', () => {
    expect(traversePseudocode[5]).toContain('DISPLAY temp -> data');
  });

  it('ptrs.temp walks through all node ids', () => {
    const state = buildList([5, 2, 8]);
    const steps = traverse(state, 8);
    const tempIds = steps
      .map((s) => s.ptrs.temp)
      .filter((t): t is string => t !== null);
    expect(tempIds).toContain('100');
    expect(tempIds).toContain('200');
    expect(tempIds).toContain('300');
  });
});

// ─── find ─────────────────────────────────────────────────────────────────────

describe('find', () => {
  it('[5, 2, 8, 9], find(8): found=true, position=3, tempPath covers nodes 1-3', () => {
    const state = buildList([5, 2, 8, 9]);
    const steps = find(state, 8, 8);
    const last: LLStep = steps[steps.length - 1];
    expect(last.explanation).toContain('Found at position 3');
    expect(last.tempPath.length).toBeGreaterThanOrEqual(3);
  });

  it('[5, 2, 8, 9], find(7): "Not found", tempPath covers all 4 nodes', () => {
    const state = buildList([5, 2, 8, 9]);
    const steps = find(state, 8, 7);
    const last: LLStep = steps[steps.length - 1];
    expect(last.explanation).toContain('not found');
    expect(last.tempPath).toHaveLength(4);
  });

  it('empty list: "List is empty!" error', () => {
    const steps = find(EMPTY, 8, 5);
    const last = steps[steps.length - 1];
    expect(last.error).toBe('List is empty!');
  });

  it('assigns sequential step ids starting at 0', () => {
    const state = buildList([1, 2, 3]);
    const steps = find(state, 8, 2);
    steps.forEach((s, i) => expect(s.id).toBe(i));
  });

  it('pseudocode array has the right number of lines', () => {
    expect(findPseudocode.length).toBeGreaterThan(0);
    expect(findPseudocode[6]).toContain('WHILE');
  });
});

// ─── multi-value insert order ─────────────────────────────────────────────────

describe('multi-value insert order', () => {
  it('inserting 5, 8, 3 at beginning gives 3, 8, 5 from head', () => {
    let state = EMPTY;
    for (const v of [5, 8, 3]) {
      const steps = insertAtBeginning(state, 8, v);
      state = { head: llView(steps[steps.length - 1]).head, nodes: llView(steps[steps.length - 1]).nodes };
    }
    expect(dataOrder({ kind: 'linkedList', head: state.head, nodes: state.nodes, capacity: 8 })).toEqual([3, 8, 5]);
  });

  it('inserting 5, 8, 3 at end gives 5, 8, 3 from head', () => {
    const state = buildList([5, 8, 3]);
    expect(dataOrder({ kind: 'linkedList', head: state.head, nodes: state.nodes, capacity: 8 })).toEqual([5, 8, 3]);
  });
});

// ─── addresses unique across operations ───────────────────────────────────────

describe('address uniqueness', () => {
  it('every node id is unique within the list', () => {
    const state = buildList([1, 2, 3, 4, 5]);
    const ids = state.nodes.map((n) => n.id);
    const unique = new Set(ids);
    expect(unique.size).toBe(ids.length);
  });

  it('delete then insert: new node gets next address, not a recycled one', () => {
    // build [1, 2, 3] → ids 100, 200, 300
    let state = buildList([1, 2, 3]);
    // delete node 200 (position 2)
    const d = deleteAtGivenPos(state, 8, 2);
    state = { head: llView(d[d.length - 1]).head, nodes: llView(d[d.length - 1]).nodes };
    // insert new node at end → should get 400
    const ins = insertAtEnd(state, 8, 99);
    const last = llView(ins[ins.length - 1]);
    const newId = last.nodes[last.nodes.length - 1].id;
    // 400 is the next unused address
    expect(parseInt(newId, 10)).toBeGreaterThan(300);
    expect(newId).not.toBe('200');
  });
});

// ─── reserveIds ───────────────────────────────────────────────────────────────

describe('reserveIds', () => {
  it('returns the requested number of sequential addresses', () => {
    const ids = reserveIds(3);
    expect(ids).toEqual(['100', '200', '300']);
  });

  it('advances the counter so the next newId call continues from where it left off', () => {
    reserveIds(2); // consumes 100, 200
    const steps = insertAtBeginning(EMPTY, 8, 99);
    const last = llView(steps[steps.length - 1]);
    expect(last.head).toBe('300');
  });

  it('reserveIds(0) returns empty array and does not advance the counter', () => {
    const ids = reserveIds(0);
    expect(ids).toHaveLength(0);
    const steps = insertAtBeginning(EMPTY, 8, 1);
    expect(llView(steps[steps.length - 1]).head).toBe('100');
  });
});

// ─── newAddress parameter ─────────────────────────────────────────────────────

describe('insertAtBeginning with newAddress', () => {
  it('uses the provided address instead of allocating a new one', () => {
    const steps = insertAtBeginning(EMPTY, 8, 5, '400');
    const last = llView(steps[steps.length - 1]);
    expect(last.head).toBe('400');
    expect(last.nodes[0].id).toBe('400');
  });

  it('does not advance the counter when a pre-reserved address is supplied', () => {
    insertAtBeginning(EMPTY, 8, 5, '400'); // counter stays at 100
    const steps = insertAtBeginning(EMPTY, 8, 9);
    expect(llView(steps[steps.length - 1]).head).toBe('100');
  });

  it('ptrs.newNode reflects the supplied address', () => {
    const steps = insertAtBeginning(EMPTY, 8, 7, '500');
    const withPtr = steps.filter((s) => s.ptrs.newNode !== null);
    expect(withPtr.every((s) => s.ptrs.newNode === '500')).toBe(true);
  });
});

describe('insertAtEnd with newAddress', () => {
  it('uses the provided address instead of allocating a new one', () => {
    const steps = insertAtEnd(EMPTY, 8, 5, '400');
    const last = llView(steps[steps.length - 1]);
    expect(last.head).toBe('400');
    expect(last.nodes[0].id).toBe('400');
  });

  it('does not advance the counter when a pre-reserved address is supplied', () => {
    insertAtEnd(EMPTY, 8, 5, '400'); // counter stays at 100
    const steps = insertAtEnd(EMPTY, 8, 9);
    expect(llView(steps[steps.length - 1]).head).toBe('100');
  });
});

describe('insertAtPosition with newAddress', () => {
  it('uses the provided address for the new node', () => {
    const state = buildList([1, 2, 3]); // 100, 200, 300
    const steps = insertAtPosition(state, 8, 2, 7, '500');
    const last = llView(steps[steps.length - 1]);
    const node = last.nodes.find((n) => n.data === 7);
    expect(node?.id).toBe('500');
  });
});

// ─── reserved-address ordering scenarios ─────────────────────────────────────

describe('reserved-address ordering for multi-value inserts', () => {
  // Helper: simulate the controls logic for Insert Head with "5, 8, 3"
  // Pre-reserve addresses in typed order, then insert reversed.
  function insertHeadMulti(base: LLState, values: number[]): LLState {
    const addrs = reserveIds(values.length);
    const reversedVals  = [...values].reverse();
    const reversedAddrs = [...addrs].reverse();
    let state = base;
    for (let k = 0; k < reversedVals.length; k++) {
      const steps = insertAtBeginning(state, 8, reversedVals[k], reversedAddrs[k]);
      const last = steps[steps.length - 1];
      if (!last.error) state = { head: llView(last).head, nodes: llView(last).nodes };
    }
    return state;
  }

  // Helper: simulate the controls logic for Insert Tail with "5, 8, 3"
  function insertTailMulti(base: LLState, values: number[]): LLState {
    const addrs = reserveIds(values.length);
    let state = base;
    for (let k = 0; k < values.length; k++) {
      const steps = insertAtEnd(state, 8, values[k], addrs[k]);
      const last = steps[steps.length - 1];
      if (!last.error) state = { head: llView(last).head, nodes: llView(last).nodes };
    }
    return state;
  }

  function view(state: LLState): LinkedListView {
    return { kind: 'linkedList', head: state.head, nodes: state.nodes, capacity: 8 };
  }

  it('Head "5, 8, 3" on empty list: data order is 5 → 8 → 3', () => {
    const state = insertHeadMulti(EMPTY, [5, 8, 3]);
    expect(dataOrder(view(state))).toEqual([5, 8, 3]);
  });

  it('Head "5, 8, 3" on empty list: addresses are 100, 200, 300 in typed order', () => {
    const state = insertHeadMulti(EMPTY, [5, 8, 3]);
    expect(idsInOrder(view(state))).toEqual(['100', '200', '300']);
  });

  it('Head "5, 8, 3" on empty list: head = 100, tail = 300', () => {
    const state = insertHeadMulti(EMPTY, [5, 8, 3]);
    expect(state.head).toBe('100');
    const ordered = idsInOrder(view(state));
    expect(ordered[ordered.length - 1]).toBe('300');
  });

  it('Tail "5, 8, 3" on empty list: data order is 5 → 8 → 3', () => {
    const state = insertTailMulti(EMPTY, [5, 8, 3]);
    expect(dataOrder(view(state))).toEqual([5, 8, 3]);
  });

  it('Tail "5, 8, 3" on empty list: addresses are 100, 200, 300 in typed order', () => {
    const state = insertTailMulti(EMPTY, [5, 8, 3]);
    expect(idsInOrder(view(state))).toEqual(['100', '200', '300']);
  });

  it('Tail "5, 8, 3" on empty list: head = 100, tail = 300', () => {
    const state = insertTailMulti(EMPTY, [5, 8, 3]);
    expect(state.head).toBe('100');
    const ordered = idsInOrder(view(state));
    expect(ordered[ordered.length - 1]).toBe('300');
  });

  it('Head "5, 8, 3" on list with 100–300: addresses are 400, 500, 600 in typed order', () => {
    // Build a list that occupies addresses 100, 200, 300
    const existing = buildList([10, 20, 30]); // 100, 200, 300
    const state = insertHeadMulti(existing, [5, 8, 3]);
    // The new nodes are prepended in order 5, 8, 3 from head
    // and their addresses must be 400, 500, 600
    const ordered = idsInOrder(view(state));
    expect(ordered.slice(0, 3)).toEqual(['400', '500', '600']);
    expect(dataOrder(view(state)).slice(0, 3)).toEqual([5, 8, 3]);
  });

  it('addresses are never reused: after Head insert+delete, next reserve starts after the last used address', () => {
    insertHeadMulti(EMPTY, [5, 8, 3]); // consumes 100, 200, 300
    // simulate a delete — does NOT recycle addresses
    const steps = insertAtBeginning(EMPTY, 8, 99);
    expect(llView(steps[steps.length - 1]).head).toBe('400');
  });
});
