import type { Step, LinkedListView, LinkedListNode } from './types';

export type { LinkedListNode };
export type LLState = { head: string | null; nodes: LinkedListNode[] };

// ─── address counter ──────────────────────────────────────────────────────────
// Each new node gets the next 100-based address. Never reused after a delete.
let _nextAddress = 100;

/** Reset the internal address counter – call only from tests. */
export function _resetId(): void {
  _nextAddress = 100;
}

/** Read the current value of the counter (for persistence). */
export function _nextAddressValue(): number {
  return _nextAddress;
}

/** Restore the counter from a persisted value (called on load). */
export function _setNextAddress(val: number): void {
  _nextAddress = val;
}

function newId(): string {
  const addr = _nextAddress;
  _nextAddress += 100;
  return String(addr);
}

/**
 * Pre-allocate `count` consecutive addresses from the counter and return them
 * as address strings.  Useful when several values are inserted in a batch so
 * that every value receives its address in typed order before any insertion
 * runs and potentially changes the counter.
 */
export function reserveIds(count: number): string[] {
  const ids: string[] = [];
  for (let k = 0; k < count; k++) ids.push(newId());
  return ids;
}

// ─── helpers ──────────────────────────────────────────────────────────────────

function listLength(state: LLState): number {
  let count = 0;
  let cur = state.head;
  while (cur !== null) {
    cur = state.nodes.find((n) => n.id === cur!)?.next ?? null;
    count++;
  }
  return count;
}

function view(state: LLState, capacity: number): LinkedListView {
  return { kind: 'linkedList', head: state.head, nodes: state.nodes, capacity };
}

// ─── Step type ────────────────────────────────────────────────────────────────
// Pointer variables carried on every step so the scene can draw them.
// All are address strings or null; i and position are numbers or null.
export type LLPointers = {
  temp:     string | null;
  prevNode: string | null;
  newNode:  string | null;
  nextNode: string | null;
  i:        number | null;
  position: number | null;
};

export type LLStep = Step & { tempPath: string[]; ptrs: LLPointers };

const NO_PTRS: LLPointers = { temp: null, prevNode: null, newNode: null, nextNode: null, i: null, position: null };

function mkStep(
  id: number,
  codeLine: number,
  explanation: string,
  highlights: string[],
  counters: { visited: number; changes: number },
  tempPath: string[],
  ptrs: LLPointers,
  state: LLState,
  capacity: number,
  error?: string,
): LLStep {
  return {
    id,
    codeLine,
    explanation,
    highlights,
    counters,
    tempPath,
    ptrs,
    ...(error !== undefined ? { error } : {}),
    view: view(state, capacity),
  };
}

// ─── insertAtBeginning ────────────────────────────────────────────────────────
//
// DISPLAY "Enter the data you want to insert"
// GET newNode -> data
// newNode -> next = head
// head = newNode
//
export function insertAtBeginning(
  state: LLState,
  capacity: number,
  data: number,
  newAddress?: string,
): LLStep[] {
  const steps: LLStep[] = [];
  let id = 0;

  if (listLength(state) >= capacity) {
    steps.push(mkStep(id++, 1, 'List is full!', [], { visited: 0, changes: 0 }, [], NO_PTRS, state, capacity, 'List is full!'));
    return steps;
  }

  // Use the pre-reserved address if provided, otherwise allocate a new one.
  const newNodeId = newAddress ?? newId();
  const newNodeObj: LinkedListNode = { id: newNodeId, data, next: null };
  // show new node in memory but not yet linked
  const allocState: LLState = { head: state.head, nodes: [...state.nodes, newNodeObj] };
  const ptrs0: LLPointers = { ...NO_PTRS, newNode: newNodeId };

  // line 1 – DISPLAY "Enter the data you want to insert"
  steps.push(mkStep(id++, 1, `DISPLAY "Enter the data you want to insert"`, [newNodeId], { visited: 0, changes: 0 }, [], ptrs0, allocState, capacity));

  // line 2 – GET newNode -> data
  steps.push(mkStep(id++, 2, `GET newNode -> data = ${data}. newNode allocated at address ${newNodeId}.`, [newNodeId], { visited: 0, changes: 0 }, [], ptrs0, allocState, capacity));

  // line 3 – newNode -> next = head
  const linkedObj: LinkedListNode = { ...newNodeObj, next: state.head };
  const linkedNodes = state.nodes.map((n) => n.id === newNodeId ? linkedObj : n);
  // new node isn't in state.nodes yet — replace in allocState
  const afterLink = allocState.nodes.map((n) => n.id === newNodeId ? linkedObj : n);
  const linkedState: LLState = { head: state.head, nodes: afterLink };
  const ptrs3: LLPointers = { ...NO_PTRS, newNode: newNodeId };
  steps.push(mkStep(id++, 3, `newNode -> next = head (${state.head ?? 'NULL'}).`, [newNodeId], { visited: 0, changes: 1 }, [], ptrs3, linkedState, capacity));

  // line 4 – head = newNode
  const finalState: LLState = { head: newNodeId, nodes: [linkedObj, ...state.nodes] };
  const ptrs4: LLPointers = { ...NO_PTRS, newNode: newNodeId };
  steps.push(mkStep(id++, 4, `head = newNode. head is now ${newNodeId} (data=${data}).`, [newNodeId], { visited: 0, changes: 2 }, [], ptrs4, finalState, capacity));

  return steps;
  void linkedNodes; // suppress unused warning
}

// ─── insertAtEnd ──────────────────────────────────────────────────────────────
//
// newNode = 400                              // line 1 (address shown symbolically)
// DISPLAY "Enter the data you want to insert"  // 2
// GET newNode -> data                           // 3
// newNode -> next = NULL                        // 4
// IF(head == NULL) THEN //added: empty list     // 5
//   head = newNode                              // 6
// ELSE                                          // 7
//   temp = head                                 // 8
//   WHILE(temp -> next != NULL)                 // 9
//     temp = temp -> next                       // 10
//   ENDWHILE                                    // 11
//   temp -> next = newNode                      // 12
// ENDIF                                         // 13
//
export function insertAtEnd(
  state: LLState,
  capacity: number,
  data: number,
  newAddress?: string,
): LLStep[] {
  const steps: LLStep[] = [];
  let id = 0;

  if (listLength(state) >= capacity) {
    steps.push(mkStep(id++, 1, 'List is full!', [], { visited: 0, changes: 0 }, [], NO_PTRS, state, capacity, 'List is full!'));
    return steps;
  }

  const newNodeId = newAddress ?? newId();
  const newNodeObj: LinkedListNode = { id: newNodeId, data, next: null };
  // new node is "in memory" from line 1 onward
  const allocState: LLState = { head: state.head, nodes: [...state.nodes, newNodeObj] };
  const ptrsNew: LLPointers = { ...NO_PTRS, newNode: newNodeId };

  // line 1 – newNode = <address>
  steps.push(mkStep(id++, 1, `newNode = ${newNodeId}. New node allocated at address ${newNodeId}.`, [newNodeId], { visited: 0, changes: 0 }, [], ptrsNew, allocState, capacity));

  // line 2 – DISPLAY
  steps.push(mkStep(id++, 2, `DISPLAY "Enter the data you want to insert"`, [newNodeId], { visited: 0, changes: 0 }, [], ptrsNew, allocState, capacity));

  // line 3 – GET newNode -> data
  steps.push(mkStep(id++, 3, `GET newNode -> data = ${data}.`, [newNodeId], { visited: 0, changes: 0 }, [], ptrsNew, allocState, capacity));

  // line 4 – newNode -> next = NULL
  steps.push(mkStep(id++, 4, `newNode -> next = NULL.`, [newNodeId], { visited: 0, changes: 0 }, [], ptrsNew, allocState, capacity));

  // line 5 – IF head == NULL
  steps.push(mkStep(id++, 5, `IF(head == NULL)? head is ${state.head ?? 'NULL'}.`, [], { visited: 0, changes: 0 }, [], ptrsNew, allocState, capacity));

  if (state.head === null) {
    // line 6 – head = newNode (empty list branch)
    const finalState: LLState = { head: newNodeId, nodes: [newNodeObj] };
    const ptrs6: LLPointers = { ...NO_PTRS, newNode: newNodeId };
    steps.push(mkStep(id++, 6, `head = newNode. head is now ${newNodeId} (data=${data}).`, [newNodeId], { visited: 0, changes: 1 }, [], ptrs6, finalState, capacity));
    return steps;
  }

  // line 8 – temp = head  (ELSE branch)
  const tempPath: string[] = [];
  let tempId = state.head;
  tempPath.push(tempId);
  let ptrsTemp: LLPointers = { ...ptrsNew, temp: tempId };
  steps.push(mkStep(id++, 8, `temp = head (${tempId}).`, [tempId, newNodeId], { visited: 1, changes: 0 }, [...tempPath], ptrsTemp, allocState, capacity));

  let tempNode = state.nodes.find((n) => n.id === tempId)!;

  // line 9/10 – WHILE loop
  while (tempNode.next !== null) {
    // line 9 – WHILE(temp -> next != NULL)
    ptrsTemp = { ...ptrsNew, temp: tempId };
    steps.push(mkStep(id++, 9, `WHILE(temp -> next != NULL): temp -> next = ${tempNode.next}. Continue.`, [tempId, newNodeId], { visited: tempPath.length, changes: 0 }, [...tempPath], ptrsTemp, allocState, capacity));
    // line 10 – temp = temp -> next
    tempId = tempNode.next;
    tempPath.push(tempId);
    tempNode = state.nodes.find((n) => n.id === tempId)!;
    ptrsTemp = { ...ptrsNew, temp: tempId };
    steps.push(mkStep(id++, 10, `temp = temp -> next (${tempId}, data=${tempNode.data}).`, [tempId, newNodeId], { visited: tempPath.length, changes: 0 }, [...tempPath], ptrsTemp, allocState, capacity));
  }

  // line 11 – ENDWHILE
  ptrsTemp = { ...ptrsNew, temp: tempId };
  steps.push(mkStep(id++, 11, `ENDWHILE. temp -> next = NULL. Last node is ${tempId}.`, [tempId, newNodeId], { visited: tempPath.length, changes: 0 }, [...tempPath], ptrsTemp, allocState, capacity));

  // line 12 – temp -> next = newNode
  const updatedNodes = allocState.nodes.map((n) => n.id === tempId ? { ...n, next: newNodeId } : n);
  const finalState: LLState = { head: state.head, nodes: updatedNodes };
  const ptrs12: LLPointers = { ...ptrsNew, temp: tempId };
  steps.push(mkStep(id++, 12, `temp -> next = newNode. ${newNodeId} (data=${data}) appended.`, [tempId, newNodeId], { visited: tempPath.length, changes: 1 }, [...tempPath], ptrs12, finalState, capacity));

  return steps;
}

// ─── insertAtPosition ─────────────────────────────────────────────────────────
//
// newNode = 400                                            // 1
// i = 1                                                   // 2
// DISPLAY "Enter the position to insert the data"         // 3
// GET position                                            // 4
// IF(position < 1 OR position > listLength) THEN //added  // 5
//   DISPLAY "Invalid position!"                           // 6
// ELSE                                                    // 7
//   temp = head                                           // 8
//   WHILE(i < position)                                   // 9
//     temp = temp -> next                                 // 10
//     i = i + 1                                          // 11
//   ENDWHILE                                              // 12
//   DISPLAY "Enter the data you want to insert"          // 13
//   GET newNode -> data                                   // 14
//   newNode -> next = temp -> next                        // 15
//   temp -> next = newNode                                // 16
// ENDIF                                                   // 17
//
export function insertAtPosition(
  state: LLState,
  capacity: number,
  position: number,
  data: number,
  newAddress?: string,
): LLStep[] {
  const steps: LLStep[] = [];
  let id = 0;
  const len = listLength(state);

  if (listLength(state) >= capacity) {
    steps.push(mkStep(id++, 1, 'List is full!', [], { visited: 0, changes: 0 }, [], NO_PTRS, state, capacity, 'List is full!'));
    return steps;
  }

  const newNodeId = newAddress ?? newId();
  const newNodeObj: LinkedListNode = { id: newNodeId, data, next: null };
  const allocState: LLState = { head: state.head, nodes: [...state.nodes, newNodeObj] };
  const ptrsBase: LLPointers = { ...NO_PTRS, newNode: newNodeId };

  // line 1 – newNode = <address>
  steps.push(mkStep(id++, 1, `newNode = ${newNodeId}. New node allocated at address ${newNodeId}.`, [newNodeId], { visited: 0, changes: 0 }, [], ptrsBase, allocState, capacity));

  // line 2 – i = 1
  let i = 1;
  const ptrs2: LLPointers = { ...ptrsBase, i };
  steps.push(mkStep(id++, 2, `i = 1.`, [newNodeId], { visited: 0, changes: 0 }, [], ptrs2, allocState, capacity));

  // line 3 – DISPLAY
  steps.push(mkStep(id++, 3, `DISPLAY "Enter the position to insert the data"`, [newNodeId], { visited: 0, changes: 0 }, [], ptrs2, allocState, capacity));

  // line 4 – GET position
  const ptrs4: LLPointers = { ...ptrs2, position };
  steps.push(mkStep(id++, 4, `GET position = ${position}.`, [newNodeId], { visited: 0, changes: 0 }, [], ptrs4, allocState, capacity));

  // line 5 – IF invalid
  steps.push(mkStep(id++, 5, `IF(position < 1 OR position > listLength)? position=${position}, listLength=${len}.`, [], { visited: 0, changes: 0 }, [], ptrs4, allocState, capacity));

  if (position < 1 || position > len) {
    // line 6 – DISPLAY "Invalid position!"
    steps.push(mkStep(id++, 6, `Invalid position!`, [], { visited: 0, changes: 0 }, [], ptrs4, state, capacity, 'Invalid position!'));
    return steps;
  }

  // line 8 – temp = head  (ELSE branch)
  const tempPath: string[] = [];
  let tempId = state.head!;
  tempPath.push(tempId);
  let ptrsTemp: LLPointers = { ...ptrs4, temp: tempId };
  steps.push(mkStep(id++, 8, `temp = head (${tempId}).`, [tempId, newNodeId], { visited: 1, changes: 0 }, [...tempPath], ptrsTemp, allocState, capacity));

  // line 9/10/11 – WHILE loop
  while (i < position) {
    const cur = state.nodes.find((n) => n.id === tempId)!;
    // line 9 – WHILE(i < position)
    ptrsTemp = { ...ptrs4, temp: tempId, i };
    steps.push(mkStep(id++, 9, `WHILE(i < position): i=${i} < ${position}. Continue.`, [tempId, newNodeId], { visited: tempPath.length, changes: 0 }, [...tempPath], ptrsTemp, allocState, capacity));
    // line 10 – temp = temp -> next
    tempId = cur.next!;
    tempPath.push(tempId);
    ptrsTemp = { ...ptrs4, temp: tempId, i };
    steps.push(mkStep(id++, 10, `temp = temp -> next (${tempId}).`, [tempId, newNodeId], { visited: tempPath.length, changes: 0 }, [...tempPath], ptrsTemp, allocState, capacity));
    // line 11 – i = i + 1
    i++;
    ptrsTemp = { ...ptrs4, temp: tempId, i };
    steps.push(mkStep(id++, 11, `i = i + 1 = ${i}.`, [tempId, newNodeId], { visited: tempPath.length, changes: 0 }, [...tempPath], ptrsTemp, allocState, capacity));
  }

  // line 12 – ENDWHILE
  ptrsTemp = { ...ptrs4, temp: tempId, i };
  steps.push(mkStep(id++, 12, `ENDWHILE. i=${i} == position=${position}.`, [tempId, newNodeId], { visited: tempPath.length, changes: 0 }, [...tempPath], ptrsTemp, allocState, capacity));

  // line 13 – DISPLAY
  steps.push(mkStep(id++, 13, `DISPLAY "Enter the data you want to insert"`, [tempId, newNodeId], { visited: tempPath.length, changes: 0 }, [...tempPath], ptrsTemp, allocState, capacity));

  // line 14 – GET newNode -> data
  steps.push(mkStep(id++, 14, `GET newNode -> data = ${data}.`, [tempId, newNodeId], { visited: tempPath.length, changes: 0 }, [...tempPath], ptrsTemp, allocState, capacity));

  // line 15 – newNode -> next = temp -> next
  const tempNode = state.nodes.find((n) => n.id === tempId)!;
  const afterTempId = tempNode.next;
  const linkedNewNode: LinkedListNode = { id: newNodeId, data, next: afterTempId };
  const afterLink15 = allocState.nodes.map((n) => n.id === newNodeId ? linkedNewNode : n);
  const state15: LLState = { head: state.head, nodes: afterLink15 };
  const ptrs15: LLPointers = { ...ptrsTemp, newNode: newNodeId };
  steps.push(mkStep(id++, 15, `newNode -> next = temp -> next (${afterTempId ?? 'NULL'}).`, [tempId, newNodeId], { visited: tempPath.length, changes: 1 }, [...tempPath], ptrs15, state15, capacity));

  // line 16 – temp -> next = newNode
  const finalNodes = state15.nodes.map((n) => n.id === tempId ? { ...n, next: newNodeId } : n);
  const finalState: LLState = { head: state.head, nodes: finalNodes };
  const ptrs16: LLPointers = { ...ptrs15 };
  steps.push(mkStep(id++, 16, `temp -> next = newNode. ${newNodeId} (data=${data}) inserted after position ${position}.`, [tempId, newNodeId], { visited: tempPath.length, changes: 2 }, [...tempPath], ptrs16, finalState, capacity));

  return steps;
}

// ─── deleteAtBeg ──────────────────────────────────────────────────────────────
//
// IF(head == NULL) THEN          // 1
//   DISPLAY "List is empty!"     // 2
// ELSE                           // 3
//   temp = head                  // 4
//   head = head -> next          // 5
//   temp = free                  // 6
// ENDIF                          // 7
//
export function deleteAtBeg(state: LLState, capacity: number): LLStep[] {
  const steps: LLStep[] = [];
  let id = 0;

  // line 1 – IF head == NULL
  steps.push(mkStep(id++, 1, `IF(head == NULL)? head is ${state.head ?? 'NULL'}.`, [], { visited: 0, changes: 0 }, [], NO_PTRS, state, capacity));

  if (state.head === null) {
    // line 2 – List is empty
    steps.push(mkStep(id++, 2, 'List is empty!', [], { visited: 0, changes: 0 }, [], NO_PTRS, state, capacity, 'List is empty!'));
    return steps;
  }

  const tempId = state.head;
  const tempNode = state.nodes.find((n) => n.id === tempId)!;
  const ptrs4: LLPointers = { ...NO_PTRS, temp: tempId };

  // line 4 – temp = head
  steps.push(mkStep(id++, 4, `temp = head (${tempId}, data=${tempNode.data}).`, [tempId], { visited: 1, changes: 0 }, [tempId], ptrs4, state, capacity));

  // line 5 – head = head -> next
  const newHead = tempNode.next;
  const ptrs5: LLPointers = { ...NO_PTRS, temp: tempId };
  steps.push(mkStep(id++, 5, `head = head -> next (${newHead ?? 'NULL'}).`, newHead ? [newHead] : [], { visited: 1, changes: 1 }, [tempId], ptrs5, state, capacity));

  // line 6 – temp = free
  const newNodes = state.nodes.filter((n) => n.id !== tempId);
  const finalState: LLState = { head: newHead, nodes: newNodes };
  const ptrs6: LLPointers = { ...NO_PTRS, temp: null };
  steps.push(mkStep(id++, 6, `temp = free. Node ${tempId} (data=${tempNode.data}) deleted.`, [], { visited: 1, changes: 1 }, [tempId], ptrs6, finalState, capacity));

  return steps;
}

// ─── deleteAtEnd ──────────────────────────────────────────────────────────────
//
// IF(head == NULL) THEN //added        // 1
//   DISPLAY "List is empty!"           // 2
// ELSE                                 // 3
//   temp = head                        // 4
//   WHILE(temp -> next != NULL)        // 5
//     prevNode = temp                  // 6
//     temp = temp -> next              // 7
//   ENDWHILE                           // 8
//   IF(temp == head) THEN              // 9
//     head = NULL                      // 10
//   ELSE                               // 11
//     prevNode -> next = NULL          // 12
//   ENDIF                              // 13
//   temp = free                        // 14
// ENDIF                                // 15
//
export function deleteAtEnd(state: LLState, capacity: number): LLStep[] {
  const steps: LLStep[] = [];
  let id = 0;

  // line 1 – IF head == NULL
  steps.push(mkStep(id++, 1, `IF(head == NULL)? head is ${state.head ?? 'NULL'}.`, [], { visited: 0, changes: 0 }, [], NO_PTRS, state, capacity));

  if (state.head === null) {
    // line 2 – List is empty
    steps.push(mkStep(id++, 2, 'List is empty!', [], { visited: 0, changes: 0 }, [], NO_PTRS, state, capacity, 'List is empty!'));
    return steps;
  }

  // line 4 – temp = head
  const tempPath: string[] = [];
  let tempId = state.head;
  tempPath.push(tempId);
  let prevId: string | null = null;
  let ptrs: LLPointers = { ...NO_PTRS, temp: tempId };
  steps.push(mkStep(id++, 4, `temp = head (${tempId}).`, [tempId], { visited: 1, changes: 0 }, [...tempPath], ptrs, state, capacity));

  let tempNode = state.nodes.find((n) => n.id === tempId)!;

  // lines 5-8 – WHILE loop
  while (tempNode.next !== null) {
    // line 5 – WHILE(temp -> next != NULL)
    ptrs = { ...NO_PTRS, temp: tempId, prevNode: prevId };
    steps.push(mkStep(id++, 5, `WHILE(temp -> next != NULL): ${tempNode.next}. Continue.`, [tempId], { visited: tempPath.length, changes: 0 }, [...tempPath], ptrs, state, capacity));
    // line 6 – prevNode = temp
    prevId = tempId;
    ptrs = { ...NO_PTRS, temp: tempId, prevNode: prevId };
    steps.push(mkStep(id++, 6, `prevNode = temp (${prevId}).`, [prevId], { visited: tempPath.length, changes: 0 }, [...tempPath], ptrs, state, capacity));
    // line 7 – temp = temp -> next
    tempId = tempNode.next;
    tempPath.push(tempId);
    tempNode = state.nodes.find((n) => n.id === tempId)!;
    ptrs = { ...NO_PTRS, temp: tempId, prevNode: prevId };
    steps.push(mkStep(id++, 7, `temp = temp -> next (${tempId}, data=${tempNode.data}).`, [tempId], { visited: tempPath.length, changes: 0 }, [...tempPath], ptrs, state, capacity));
  }

  // line 8 – ENDWHILE
  ptrs = { ...NO_PTRS, temp: tempId, prevNode: prevId };
  steps.push(mkStep(id++, 8, `ENDWHILE. temp -> next = NULL. Last node: ${tempId}.`, [tempId], { visited: tempPath.length, changes: 0 }, [...tempPath], ptrs, state, capacity));

  // line 9 – IF(temp == head)
  steps.push(mkStep(id++, 9, `IF(temp == head)? ${tempId} == ${state.head}?`, [tempId], { visited: tempPath.length, changes: 0 }, [...tempPath], ptrs, state, capacity));

  let finalState: LLState;

  if (tempId === state.head) {
    // line 10 – head = NULL (single-node list)
    finalState = { head: null, nodes: [] };
    const ptrs10: LLPointers = { ...NO_PTRS, temp: tempId };
    steps.push(mkStep(id++, 10, 'head = NULL. List is now empty.', [], { visited: 1, changes: 1 }, [...tempPath], ptrs10, finalState, capacity));
  } else {
    // line 12 – prevNode -> next = NULL
    const newNodes = state.nodes
      .filter((n) => n.id !== tempId)
      .map((n) => n.id === prevId ? { ...n, next: null } : n);
    finalState = { head: state.head, nodes: newNodes };
    const ptrs12: LLPointers = { ...NO_PTRS, temp: tempId, prevNode: prevId };
    steps.push(mkStep(id++, 12, `prevNode (${prevId}) -> next = NULL.`, prevId ? [prevId] : [], { visited: tempPath.length, changes: 1 }, [...tempPath], ptrs12, finalState, capacity));
  }

  // line 14 – temp = free
  const ptrs14: LLPointers = { ...NO_PTRS, temp: null, prevNode: prevId };
  steps.push(mkStep(id++, 14, `temp = free. Node ${tempId} (data=${tempNode.data}) deleted.`, [], { visited: tempPath.length, changes: 1 }, [...tempPath], ptrs14, finalState, capacity));

  return steps;
}

// ─── deleteAtGivenPos ─────────────────────────────────────────────────────────
//
// temp = head                                              // 1
// i = 1 //added                                           // 2
// DISPLAY "Enter position where you want to delete"       // 3
// GET position                                            // 4
// IF(position < 1 OR position > listLength) THEN //added  // 5
//   DISPLAY "Invalid position!"                           // 6
// ELSE                                                    // 7
//   IF(position == 1) THEN //added: same as deleteAtBeg   // 8
//     deleteAtBeg()                                       // 9
//   ELSE                                                  // 10
//     WHILE(i < position - 1)                             // 11
//       temp = temp -> next                               // 12
//       i = i + 1                                        // 13
//     ENDWHILE                                            // 14
//     nextNode = temp -> next                             // 15
//     temp -> next = nextNode -> next                     // 16
//     nextNode = free                                     // 17
//   ENDIF                                                 // 18
// ENDIF                                                   // 19
//
export function deleteAtGivenPos(state: LLState, capacity: number, position: number): LLStep[] {
  const steps: LLStep[] = [];
  let id = 0;
  const len = listLength(state);

  // line 1 – temp = head  (note: we still check empty after)
  if (state.head === null) {
    // Even if head==NULL we show line 1 attempt then error
    steps.push(mkStep(id++, 1, `temp = head (NULL). List is empty!`, [], { visited: 0, changes: 0 }, [], NO_PTRS, state, capacity, 'List is empty!'));
    return steps;
  }

  let tempId = state.head;
  const tempPath: string[] = [tempId];
  let ptrs: LLPointers = { ...NO_PTRS, temp: tempId };
  steps.push(mkStep(id++, 1, `temp = head (${tempId}).`, [tempId], { visited: 1, changes: 0 }, [...tempPath], ptrs, state, capacity));

  // line 2 – i = 1
  let i = 1;
  ptrs = { ...ptrs, i };
  steps.push(mkStep(id++, 2, `i = 1.`, [tempId], { visited: 1, changes: 0 }, [...tempPath], ptrs, state, capacity));

  // line 3 – DISPLAY
  steps.push(mkStep(id++, 3, `DISPLAY "Enter position where you want to delete"`, [tempId], { visited: 1, changes: 0 }, [...tempPath], ptrs, state, capacity));

  // line 4 – GET position
  ptrs = { ...ptrs, position };
  steps.push(mkStep(id++, 4, `GET position = ${position}.`, [tempId], { visited: 1, changes: 0 }, [...tempPath], ptrs, state, capacity));

  // line 5 – IF invalid
  steps.push(mkStep(id++, 5, `IF(position < 1 OR position > listLength)? position=${position}, listLength=${len}.`, [], { visited: 1, changes: 0 }, [...tempPath], ptrs, state, capacity));

  if (position < 1 || position > len) {
    // line 6 – Invalid
    steps.push(mkStep(id++, 6, 'Invalid position!', [], { visited: 0, changes: 0 }, [], ptrs, state, capacity, 'Invalid position!'));
    return steps;
  }

  // line 8 – IF position == 1
  steps.push(mkStep(id++, 8, `IF(position == 1)? position=${position}.`, [tempId], { visited: 1, changes: 0 }, [...tempPath], ptrs, state, capacity));

  if (position === 1) {
    // line 9 – deleteAtBeg()
    steps.push(mkStep(id++, 9, 'position == 1 → calling deleteAtBeg().', [tempId], { visited: 1, changes: 0 }, [...tempPath], ptrs, state, capacity));
    const subSteps = deleteAtBeg(state, capacity);
    // reset sub-step ids to continue sequentially
    return [...steps, ...subSteps.map((s, idx) => ({ ...s, id: id + idx }))];
  }

  // line 11 – ELSE: walk to position - 1
  // (loop starts with temp already at head = position 1)
  while (i < position - 1) {
    const cur = state.nodes.find((n) => n.id === tempId)!;
    // line 11 – WHILE check
    ptrs = { ...NO_PTRS, temp: tempId, i, position };
    steps.push(mkStep(id++, 11, `WHILE(i < position - 1): i=${i} < ${position - 1}. Continue.`, [tempId], { visited: tempPath.length, changes: 0 }, [...tempPath], ptrs, state, capacity));
    // line 12 – temp = temp -> next
    tempId = cur.next!;
    tempPath.push(tempId);
    ptrs = { ...NO_PTRS, temp: tempId, i, position };
    steps.push(mkStep(id++, 12, `temp = temp -> next (${tempId}).`, [tempId], { visited: tempPath.length, changes: 0 }, [...tempPath], ptrs, state, capacity));
    // line 13 – i = i + 1
    i++;
    ptrs = { ...NO_PTRS, temp: tempId, i, position };
    steps.push(mkStep(id++, 13, `i = i + 1 = ${i}.`, [tempId], { visited: tempPath.length, changes: 0 }, [...tempPath], ptrs, state, capacity));
  }

  // line 14 – ENDWHILE
  ptrs = { ...NO_PTRS, temp: tempId, i, position };
  steps.push(mkStep(id++, 14, `ENDWHILE. i=${i} == position - 1 = ${position - 1}.`, [tempId], { visited: tempPath.length, changes: 0 }, [...tempPath], ptrs, state, capacity));

  // line 15 – nextNode = temp -> next
  const tempNode2 = state.nodes.find((n) => n.id === tempId)!;
  const nextNodeId = tempNode2.next!;
  const nextNodeObj = state.nodes.find((n) => n.id === nextNodeId)!;
  ptrs = { ...NO_PTRS, temp: tempId, nextNode: nextNodeId, i, position };
  steps.push(mkStep(id++, 15, `nextNode = temp -> next (${nextNodeId}, data=${nextNodeObj.data}).`, [nextNodeId], { visited: tempPath.length, changes: 0 }, [...tempPath], ptrs, state, capacity));

  // line 16 – temp -> next = nextNode -> next
  const afterNextId = nextNodeObj.next;
  const newNodes16 = state.nodes
    .filter((n) => n.id !== nextNodeId)
    .map((n) => n.id === tempId ? { ...n, next: afterNextId } : n);
  const state16: LLState = { head: state.head, nodes: newNodes16 };
  ptrs = { ...NO_PTRS, temp: tempId, nextNode: nextNodeId, i, position };
  steps.push(mkStep(id++, 16, `temp -> next = nextNode -> next (${afterNextId ?? 'NULL'}).`, [tempId], { visited: tempPath.length, changes: 1 }, [...tempPath], ptrs, state16, capacity));

  // line 17 – nextNode = free
  const ptrs17: LLPointers = { ...NO_PTRS, temp: tempId, nextNode: null, i, position };
  steps.push(mkStep(id++, 17, `nextNode = free. Node ${nextNodeId} (data=${nextNodeObj.data}) at position ${position} deleted.`, [], { visited: tempPath.length, changes: 1 }, [...tempPath], ptrs17, state16, capacity));

  return steps;
}

// ─── traverse ─────────────────────────────────────────────────────────────────
//
// IF(head == NULL) THEN          // 1
//   DISPLAY "List is empty!"     // 2
// ELSE                           // 3
//   temp = head                  // 4
//   WHILE(temp != NULL)          // 5
//     DISPLAY temp -> data       // 6
//     temp = temp -> next        // 7
//   ENDWHILE                     // 8
// ENDIF                          // 9
//
export function traverse(state: LLState, capacity: number): LLStep[] {
  const steps: LLStep[] = [];
  let id = 0;

  // line 1 – IF head == NULL
  steps.push(mkStep(id++, 1, `IF(head == NULL)? head is ${state.head ?? 'NULL'}.`, [], { visited: 0, changes: 0 }, [], NO_PTRS, state, capacity));

  if (state.head === null) {
    // line 2 – List is empty
    steps.push(mkStep(id++, 2, 'List is empty!', [], { visited: 0, changes: 0 }, [], NO_PTRS, state, capacity, 'List is empty!'));
    return steps;
  }

  // line 4 – temp = head
  const tempPath: string[] = [];
  let tempId: string | null = state.head;
  tempPath.push(tempId);
  let ptrs: LLPointers = { ...NO_PTRS, temp: tempId };
  steps.push(mkStep(id++, 4, `temp = head (${tempId}).`, [tempId], { visited: 1, changes: 0 }, [...tempPath], ptrs, state, capacity));

  let tempNode = state.nodes.find((n) => n.id === tempId)!;

  while (tempId !== null) {
    // line 5 – WHILE(temp != NULL)
    ptrs = { ...NO_PTRS, temp: tempId };
    steps.push(mkStep(id++, 5, `WHILE(temp != NULL): temp = ${tempId}. Continue.`, [tempId], { visited: tempPath.length, changes: 0 }, [...tempPath], ptrs, state, capacity));
    // line 6 – DISPLAY temp -> data
    steps.push(mkStep(id++, 6, `DISPLAY temp -> data = ${tempNode.data}.`, [tempId], { visited: tempPath.length, changes: 0 }, [...tempPath], ptrs, state, capacity));
    // line 7 – temp = temp -> next
    const nextId = tempNode.next;
    tempId = nextId;
    if (tempId !== null) {
      tempPath.push(tempId);
      tempNode = state.nodes.find((n) => n.id === tempId!)!;
    }
    ptrs = { ...NO_PTRS, temp: tempId };
    steps.push(mkStep(id++, 7, `temp = temp -> next (${tempId ?? 'NULL'}).`, tempId ? [tempId] : [], { visited: tempPath.length, changes: 0 }, [...tempPath], ptrs, state, capacity));
  }

  // line 8 – ENDWHILE
  ptrs = { ...NO_PTRS, temp: null };
  steps.push(mkStep(id++, 8, 'ENDWHILE. temp == NULL. Traversal complete.', [], { visited: tempPath.length, changes: 0 }, [...tempPath], ptrs, state, capacity));

  return steps;
}

// ─── find ─────────────────────────────────────────────────────────────────────
// (not in the DSA521S notes; kept from previous version for the AI tutor)
export function find(state: LLState, capacity: number, x: number): LLStep[] {
  const steps: LLStep[] = [];
  let id = 0;

  steps.push(mkStep(id++, 1, `IF(head == NULL)? head is ${state.head ?? 'NULL'}.`, [], { visited: 0, changes: 0 }, [], NO_PTRS, state, capacity));

  if (state.head === null) {
    steps.push(mkStep(id++, 2, 'List is empty!', [], { visited: 0, changes: 0 }, [], NO_PTRS, state, capacity, 'List is empty!'));
    return steps;
  }

  let tempId: string | null = state.head;
  let position = 1;
  let found = false;
  const tempPath: string[] = [];
  tempPath.push(tempId);
  let ptrs: LLPointers = { ...NO_PTRS, temp: tempId, position };
  steps.push(mkStep(id++, 4, `temp = head (${tempId}).`, [tempId], { visited: 1, changes: 0 }, [...tempPath], ptrs, state, capacity));
  steps.push(mkStep(id++, 5, 'position = 1.', [tempId], { visited: 1, changes: 0 }, [...tempPath], ptrs, state, capacity));
  steps.push(mkStep(id++, 6, 'found = FALSE.', [tempId], { visited: 1, changes: 0 }, [...tempPath], ptrs, state, capacity));

  while (tempId !== null && !found) {
    const tempNode = state.nodes.find((n) => n.id === tempId!)!;
    ptrs = { ...NO_PTRS, temp: tempId, position };
    steps.push(mkStep(id++, 7, `temp != NULL AND found == FALSE. Check data.`, [tempId], { visited: tempPath.length, changes: 0 }, [...tempPath], ptrs, state, capacity));
    steps.push(mkStep(id++, 8, `temp -> data (${tempNode.data}) == x (${x})?`, [tempId], { visited: tempPath.length, changes: 0 }, [...tempPath], ptrs, state, capacity));

    if (tempNode.data === x) {
      found = true;
      steps.push(mkStep(id++, 9, `Match! found = TRUE at position ${position}.`, [tempId], { visited: tempPath.length, changes: 0 }, [...tempPath], ptrs, state, capacity));
    } else {
      const nextId = tempNode.next;
      tempId = nextId;
      if (tempId !== null) tempPath.push(tempId);
      position++;
      ptrs = { ...NO_PTRS, temp: tempId, position };
      steps.push(mkStep(id++, 11, `No match. temp = temp -> next (${tempId ?? 'NULL'}).`, tempId ? [tempId] : [], { visited: tempPath.length, changes: 0 }, [...tempPath], ptrs, state, capacity));
      steps.push(mkStep(id++, 12, `position = ${position}.`, tempId ? [tempId] : [], { visited: tempPath.length, changes: 0 }, [...tempPath], ptrs, state, capacity));
    }
  }

  steps.push(mkStep(id++, 14, `End WHILE. found = ${found}.`, [], { visited: tempPath.length, changes: 0 }, [...tempPath], ptrs, state, capacity));

  if (found) {
    steps.push(mkStep(id++, 16, `Found at position ${position}.`, [], { visited: tempPath.length, changes: 0 }, [...tempPath], ptrs, state, capacity));
  } else {
    steps.push(mkStep(id++, 18, `x = ${x} not found in list.`, [], { visited: tempPath.length, changes: 0 }, [...tempPath], ptrs, state, capacity));
  }

  return steps;
}

// ─── backward-compatible aliases ──────────────────────────────────────────────
// The store and UI still import the old names; map them to the new functions.
export const insertAfterPosition = insertAtPosition;
export const deleteAtBeginning   = deleteAtBeg;
export const deleteAtPosition    = deleteAtGivenPos;
