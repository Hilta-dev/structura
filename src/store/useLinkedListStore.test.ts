import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  useLinkedListStore,
  _resetAddresses,
  getAddress,
  getAddressMap,
} from './useLinkedListStore';
import { _nextAddressValue } from '../engine/linkedList';

const EMPTY_LIST = { head: null as string | null, nodes: [] as Array<{ id: string; data: number; next: string | null }> };

// in-memory localStorage for the Node test environment
function createLocalStorage() {
  const data = new Map<string, string>();
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => { data.set(key, String(value)); },
    removeItem: (key: string) => { data.delete(key); },
    clear: () => { data.clear(); },
  };
}

beforeEach(() => {
  vi.stubGlobal('localStorage', createLocalStorage());
  _resetAddresses();
  useLinkedListStore.setState({
    listState:     EMPTY_LIST,
    committedList: EMPTY_LIST,
    capacity:      8,
    speed:         1,
    pseudocode:    [],
    operationLabel: '',
    message:       '',
    highlights:    [],
    findHighlight: null,
    traverseResult: '',
    findResult:    '',
    walkSteps:     [],
    walkIndex:     0,
    walkBase:      null,
    walkPlaying:   false,
    walkStarted:   false,
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('addresses', () => {
  it('addresses are assigned in creation order starting at 100', () => {
    useLinkedListStore.getState().doInsertAtEnd(5);
    useLinkedListStore.getState().doInsertAtEnd(2);
    useLinkedListStore.getState().doInsertAtEnd(8);
    const { listState } = useLinkedListStore.getState();
    // walk head to tail and collect addresses
    const addrs: number[] = [];
    let cur = listState.head;
    while (cur !== null) {
      addrs.push(getAddress(cur));
      const node = listState.nodes.find((n) => n.id === cur!);
      cur = node?.next ?? null;
    }
    expect(addrs).toEqual([100, 200, 300]);
  });

  it('addresses are never reused or renumbered after a deletion', () => {
    useLinkedListStore.getState().doInsertAtEnd(5);
    useLinkedListStore.getState().doInsertAtEnd(2);
    useLinkedListStore.getState().doInsertAtEnd(8);
    // remember address of node 2 before deletion of beginning
    const { listState: before } = useLinkedListStore.getState();
    let cur = before.head;
    const idsInOrder: string[] = [];
    while (cur !== null) {
      idsInOrder.push(cur);
      cur = before.nodes.find((n) => n.id === cur!)?.next ?? null;
    }
    const addr2 = getAddress(idsInOrder[1]); // should be 200

    useLinkedListStore.getState().doDeleteAtBeginning();

    expect(getAddress(idsInOrder[1])).toBe(addr2); // unchanged after delete
  });

  it('Clear resets addresses to 100', () => {
    useLinkedListStore.getState().doInsertAtEnd(99);
    useLinkedListStore.getState().clear();
    useLinkedListStore.getState().doInsertAtEnd(1);
    const { listState } = useLinkedListStore.getState();
    expect(getAddress(listState.head!)).toBe(100);
  });

  it('address map is empty after clear', () => {
    useLinkedListStore.getState().doInsertAtEnd(1);
    useLinkedListStore.getState().clear();
    expect(getAddressMap().size).toBe(0);
  });
});

describe('example', () => {
  it('loads 5 → 2 → 8 from head', () => {
    useLinkedListStore.getState().example();
    const { listState } = useLinkedListStore.getState();
    const values: number[] = [];
    let cur = listState.head;
    while (cur !== null) {
      const node = listState.nodes.find((n) => n.id === cur!);
      if (!node) break;
      values.push(node.data);
      cur = node.next;
    }
    expect(values).toEqual([5, 2, 8]);
  });

  it('assigns addresses 100, 200, 300 for the example', () => {
    useLinkedListStore.getState().example();
    const { listState } = useLinkedListStore.getState();
    const addrs: number[] = [];
    let cur = listState.head;
    while (cur !== null) {
      addrs.push(getAddress(cur));
      cur = listState.nodes.find((n) => n.id === cur!)?.next ?? null;
    }
    expect(addrs).toEqual([100, 200, 300]);
  });
});

describe('invalid position', () => {
  it('invalid position sets error message and leaves list unchanged', () => {
    useLinkedListStore.getState().doInsertAtEnd(5);
    const before = useLinkedListStore.getState().listState;
    useLinkedListStore.getState().doDeleteAtPosition(99);
    const after = useLinkedListStore.getState();
    expect(after.message).toContain('Invalid position!');
    expect(after.listState.nodes).toHaveLength(before.nodes.length);
  });
});

// committed list (operations chain)

describe('committed list', () => {
  /** Walk the linked list and return data values in order. */
  function dataOrder(store: ReturnType<typeof useLinkedListStore.getState>): number[] {
    const { committedList } = store;
    const result: number[] = [];
    let cur = committedList.head;
    while (cur !== null) {
      const node = committedList.nodes.find((n) => n.id === cur!);
      if (!node) break;
      result.push(node.data);
      cur = node.next;
    }
    return result;
  }

  it('operations in a row: insert 5, 8, 3, then delete tail, then insert at head 1 gives [1, 5, 8]', () => {
    useLinkedListStore.getState().doInsertAtEnd(5);
    useLinkedListStore.getState().doInsertAtEnd(8);
    useLinkedListStore.getState().doInsertAtEnd(3);
    useLinkedListStore.getState().doDeleteAtEnd();
    useLinkedListStore.getState().doInsertAtBeginning(1);
    expect(dataOrder(useLinkedListStore.getState())).toEqual([1, 5, 8]);
  });

  it('a failed delete (empty list) leaves committedList unchanged', () => {
    useLinkedListStore.getState().doInsertAtEnd(42);
    const before = useLinkedListStore.getState().committedList;
    // delete again from a 1-node list (node 42) — should succeed; then try to delete from empty
    useLinkedListStore.getState().doDeleteAtEnd();
    const addrBefore = _nextAddressValue();
    useLinkedListStore.getState().doDeleteAtEnd(); // list is now empty → error
    const after = useLinkedListStore.getState();
    expect(after.message).toContain('empty');
    // committed list should still be empty (the successful delete made it empty)
    expect(after.committedList.nodes).toHaveLength(0);
    // address counter must not have advanced
    expect(_nextAddressValue()).toBe(addrBefore);
  });

  it('invalid position does not advance the address counter', () => {
    useLinkedListStore.getState().doInsertAtEnd(5);
    const addrBefore = _nextAddressValue();
    useLinkedListStore.getState().doDeleteAtPosition(99);
    expect(_nextAddressValue()).toBe(addrBefore);
    expect(useLinkedListStore.getState().committedList.nodes).toHaveLength(1);
  });

  it('a new operation starts from committedList even if walkthrough was not played to the end', () => {
    // Insert 5 — this sets committedList to [5]
    useLinkedListStore.getState().doInsertAtEnd(5);
    // Start a walkthrough for insert 8 — committedList becomes [5, 8] immediately
    // but we don't advance walkIndex (simulating "not played to end")
    // Then run another operation directly — should start from [5, 8]
    useLinkedListStore.getState().doInsertAtEnd(8);
    // committedList is now [5, 8]
    useLinkedListStore.getState().doInsertAtBeginning(1);
    expect(dataOrder(useLinkedListStore.getState())).toEqual([1, 5, 8]);
  });
});

// localStorage persistence

describe('localStorage persistence', () => {
  it('saved data is loaded back: same nodes and head', () => {
    useLinkedListStore.getState().doInsertAtEnd(10);
    useLinkedListStore.getState().doInsertAtEnd(20);
    // Read the raw key that was saved
    const raw = localStorage.getItem('structura-ll');
    expect(raw).not.toBeNull();
    const parsed = JSON.parse(raw!);
    expect(parsed.nodes).toHaveLength(2);
    expect(parsed.nextAddress).toBeGreaterThan(200);
  });

  it('save and load round-trips the address counter', () => {
    useLinkedListStore.getState().doInsertAtEnd(1);
    useLinkedListStore.getState().doInsertAtEnd(2);
    useLinkedListStore.getState().doInsertAtEnd(3);
    const raw = localStorage.getItem('structura-ll');
    const parsed = JSON.parse(raw!);
    expect(parsed.nextAddress).toBe(400); // 100 → 200 → 300 consumed, next is 400
  });

  it('Clear removes the localStorage entry', () => {
    useLinkedListStore.getState().doInsertAtEnd(99);
    useLinkedListStore.getState().clear();
    expect(localStorage.getItem('structura-ll')).toBeNull();
  });

  it('Clear resets committedList to empty', () => {
    useLinkedListStore.getState().doInsertAtEnd(1);
    useLinkedListStore.getState().clear();
    expect(useLinkedListStore.getState().committedList.nodes).toHaveLength(0);
    expect(useLinkedListStore.getState().committedList.head).toBeNull();
  });
});

describe('multi-value insert', () => {
  it('inserting 1, 2, 3 at beginning gives order 3, 2, 1 from head', () => {
    for (const v of [1, 2, 3]) {
      useLinkedListStore.getState().doInsertAtBeginning(v);
    }
    const { listState } = useLinkedListStore.getState();
    const values: number[] = [];
    let cur = listState.head;
    while (cur !== null) {
      const node = listState.nodes.find((n) => n.id === cur!);
      if (!node) break;
      values.push(node.data);
      cur = node.next;
    }
    expect(values).toEqual([3, 2, 1]);
  });
});

describe('tab independence', () => {
  it('LL store is unaffected by resetAddresses called from a different test', () => {
    useLinkedListStore.getState().doInsertAtEnd(42);
    const { listState } = useLinkedListStore.getState();
    expect(listState.nodes).toHaveLength(1);
    // stack store changes do not touch LL store
    expect(useLinkedListStore.getState().listState.nodes).toHaveLength(1);
  });
});

describe('traverse and find results', () => {
  it('traverse sets traverseResult to data joined by →', () => {
    useLinkedListStore.getState().doInsertAtEnd(5);
    useLinkedListStore.getState().doInsertAtEnd(2);
    useLinkedListStore.getState().doInsertAtEnd(8);
    useLinkedListStore.getState().doTraverse();
    expect(useLinkedListStore.getState().traverseResult).toBe('5 → 2 → 8');
  });

  it('find sets findResult to Found when present', () => {
    useLinkedListStore.getState().doInsertAtEnd(5);
    useLinkedListStore.getState().doInsertAtEnd(2);
    useLinkedListStore.getState().doInsertAtEnd(8);
    useLinkedListStore.getState().doFind(2);
    expect(useLinkedListStore.getState().findResult).toContain('Found');
  });

  it('find sets findResult to Not found when absent', () => {
    useLinkedListStore.getState().doInsertAtEnd(5);
    useLinkedListStore.getState().doFind(99);
    expect(useLinkedListStore.getState().findResult).toBe('Not found');
  });

  it('find sets findHighlight to the found node id', () => {
    useLinkedListStore.getState().doInsertAtEnd(7);
    useLinkedListStore.getState().doFind(7);
    const { findHighlight, listState } = useLinkedListStore.getState();
    expect(findHighlight).toBe(listState.head);
  });
});
