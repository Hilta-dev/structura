export type TopicId = 'linked-list' | 'stack' | 'queue';

export type Difficulty = 'Easy' | 'Medium';

type QuestionBase = {
  id: string;
  topic: TopicId;
  difficulty: Difficulty;
  hint: string;
  explanation: string;
};

export type MultipleChoiceQuestion = QuestionBase & {
  type: 'multiple-choice';
  question: string;
  // exactly 4 options, in display order
  options: string[];
  correctIndex: number;
};

export type FillBlank = {
  options: string[];
  correctIndex: number;
};

export type FillBlankQuestion = QuestionBase & {
  type: 'fill-blank';
  question: string;
  // code lines, a blank is written as {1}, {2}, {3}
  lines: string[];
  // one entry per blank, in the same order as the {n} markers
  blanks: FillBlank[];
};

export type PracticeQuestion = MultipleChoiceQuestion | FillBlankQuestion;

export const QUESTIONS: PracticeQuestion[] = [
  {
    id: 'LL1',
    topic: 'linked-list',
    difficulty: 'Easy',
    type: 'multiple-choice',
    question:
      'A linked list holds 5 → 2 → 8, with head pointing at 5. What does traversing from the head visit, in order?',
    options: ['5, 2, 8', '8, 2, 5', '5, 8', '2, 5, 8'],
    correctIndex: 0,
    hint: 'Traversal starts at the head and follows the next pointers.',
    explanation:
      'Start at the head (5), follow next to 2, then to 8, and stop when next is null.',
  },
  {
    id: 'LL2',
    topic: 'linked-list',
    difficulty: 'Easy',
    type: 'multiple-choice',
    question: 'In a singly linked list, what does the next pointer of the last node hold?',
    options: ['The head node', 'The previous node', 'null (nothing)', 'The value 0'],
    correctIndex: 2,
    hint: 'Think about how a traversal knows when to stop.',
    explanation:
      'The last node has no node after it, so its next pointer is null. A traversal stops when it reaches null.',
  },
  {
    id: 'LL3',
    topic: 'linked-list',
    difficulty: 'Easy',
    type: 'multiple-choice',
    question:
      'The list is 5 → 2 → 8. You insert 1 at the beginning. What is the order from the head now?',
    options: ['5, 2, 8, 1', '1, 5, 2, 8', '5, 1, 2, 8', '1, 2, 5, 8'],
    correctIndex: 1,
    hint: 'The new node becomes the new head.',
    explanation:
      "The new node's next points at the old head (5), then the head moves to the new node, giving 1 → 5 → 2 → 8.",
  },
  {
    id: 'LL4',
    topic: 'linked-list',
    difficulty: 'Medium',
    type: 'multiple-choice',
    question:
      'You start with an empty list and insert 1, then 2, then 3, each at the beginning. What is the order from the head?',
    options: ['1, 2, 3', '2, 1, 3', '1, 3, 2', '3, 2, 1'],
    correctIndex: 3,
    hint: 'Each new value goes in front of the earlier ones.',
    explanation:
      'Insert 1 gives [1]. Insert 2 at the front gives [2, 1]. Insert 3 at the front gives [3, 2, 1].',
  },
  {
    id: 'LL5',
    topic: 'linked-list',
    difficulty: 'Medium',
    type: 'multiple-choice',
    question:
      "In the list 4 → 7 → 9 you want to delete the node holding 7. Which pointer change does it?",
    options: [
      "Make 4's next point to 9",
      "Make 9's next point to 4",
      'Make the head point to 9',
      "Make 7's next point to null",
    ],
    correctIndex: 0,
    hint: 'Which node needs a new next so that 7 is skipped?',
    explanation:
      "Node 4 must skip over 7 and point straight to 9. Then nothing points to 7 any more, so it is gone from the list. Setting 7's next to null would not remove 7 from the chain.",
  },
  {
    id: 'LL6',
    topic: 'linked-list',
    difficulty: 'Medium',
    type: 'multiple-choice',
    question:
      'A linked list has n nodes. In the worst case, how many nodes do you visit to find a value?',
    options: ['1', 'log n', 'n', 'n × n'],
    correctIndex: 2,
    hint: 'You can only start at the head and follow next, one node at a time.',
    explanation:
      'A linked list has no jump to the middle. In the worst case the value is last or missing, so you visit all n nodes. That is O(n).',
  },
  {
    id: 'LL7',
    topic: 'linked-list',
    difficulty: 'Medium',
    type: 'fill-blank',
    question:
      'Complete the pseudocode that inserts a new node at the beginning of a singly linked list. Example: the user types 4.',
    lines: [
      'DISPLAY "Enter the data you want to insert"',
      'GET newNode->data',
      'newNode->{1} = head',
      '{2} = newNode',
    ],
    blanks: [
      { options: ['data', 'next', 'head', 'tail'], correctIndex: 1 },
      { options: ['tail', 'head->next', 'head', 'newNode->data'], correctIndex: 2 },
    ],
    hint: 'The new node must point at the old head before head moves.',
    explanation:
      "Line 3 points the new node's next at the old head, so the rest of the list stays connected. Only then does line 4 move head to the new node. If you swapped the two lines, you would lose the rest of the list.",
  },
  {
    id: 'LL8',
    topic: 'linked-list',
    difficulty: 'Medium',
    type: 'fill-blank',
    question: 'Complete the pseudocode that displays every value in a singly linked list.',
    lines: [
      'current = head',
      'WHILE current {1} NULL',
      '    DISPLAY current->{2}',
      '    current = current->{3}',
      'END WHILE',
    ],
    blanks: [
      { options: ['==', '!=', '<', '>'], correctIndex: 1 },
      { options: ['next', 'data', 'head', 'NULL'], correctIndex: 1 },
      { options: ['data', 'head', 'next', 'prev'], correctIndex: 2 },
    ],
    hint: 'Show the data, then move along with next.',
    explanation:
      "The loop keeps going while current is not NULL. Inside it, show current's data, then follow next to the next node. When current becomes NULL, the last node has been shown. It visits n nodes, so it is O(n).",
  },
  {
    id: 'ST1',
    topic: 'stack',
    difficulty: 'Easy',
    type: 'multiple-choice',
    question: 'Which rule does a stack follow?',
    options: ['First in, first out', 'Last in, first out', 'Smallest value first', 'Random order'],
    correctIndex: 1,
    hint: 'Think of a pile of plates.',
    explanation: 'A stack is LIFO: the last value pushed is the first value popped.',
  },
  {
    id: 'ST2',
    topic: 'stack',
    difficulty: 'Easy',
    type: 'multiple-choice',
    question: 'You push 1, push 2, push 3, then pop. Which value does pop return?',
    options: ['1', '2', 'Nothing', '3'],
    correctIndex: 3,
    hint: 'Pop works on the top of the stack.',
    explanation:
      '3 was pushed last, so it sits on top. Pop removes and returns it, leaving 1 and 2.',
  },
  {
    id: 'ST3',
    topic: 'stack',
    difficulty: 'Easy',
    type: 'multiple-choice',
    question: 'What does peek do on a stack?',
    options: [
      'Returns the top value without removing it',
      'Removes the top value',
      'Returns the bottom value',
      'Checks whether the stack is full',
    ],
    correctIndex: 0,
    hint: 'Peek means look, not take.',
    explanation:
      'Peek shows the top value and leaves the stack unchanged. Pop is the operation that removes it.',
  },
  {
    id: 'ST4',
    topic: 'stack',
    difficulty: 'Medium',
    type: 'multiple-choice',
    question:
      'Start with an empty stack: push 4, push 7, pop, push 9, push 2, pop. What does the stack hold, from bottom to top?',
    options: ['4, 7', '9, 2', '4, 9', '4, 9, 2'],
    correctIndex: 2,
    hint: 'Write the stack down after every step.',
    explanation:
      'push 4 gives [4]; push 7 gives [4, 7]; pop removes 7 giving [4]; push 9 gives [4, 9]; push 2 gives [4, 9, 2]; pop removes 2 giving [4, 9].',
  },
  {
    id: 'ST5',
    topic: 'stack',
    difficulty: 'Medium',
    type: 'multiple-choice',
    question:
      'A stack with room for 3 values already holds 3. What happens when you push a fourth?',
    options: [
      'The bottom value is dropped',
      'Stack overflow: the push is rejected and the stack stays the same',
      'The top value is replaced',
      'The stack grows to hold 4',
    ],
    correctIndex: 1,
    hint: 'The size is fixed when the stack is created.',
    explanation:
      'Pushing onto a full stack is an overflow error. The push fails and the stack is unchanged.',
  },
  {
    id: 'ST6',
    topic: 'stack',
    difficulty: 'Medium',
    type: 'multiple-choice',
    question: 'What happens when you pop an empty stack?',
    options: [
      'It returns 0',
      'It returns the last value that was popped',
      'The stack becomes full',
      'Stack underflow: there is nothing to remove, so it is an error',
    ],
    correctIndex: 3,
    hint: 'Can you take something out of nothing?',
    explanation:
      'Popping an empty stack is an underflow error. That is why isEmpty is checked before a pop.',
  },
  {
    id: 'ST7',
    topic: 'stack',
    difficulty: 'Medium',
    type: 'fill-blank',
    question:
      'Complete the pseudocode for push on an array-based stack. The array is stack, its size is MAX, and top is -1 when the stack is empty.',
    lines: [
      'IF top {1} MAX - 1 THEN',
      '    DISPLAY "Stack overflow"',
      'ELSE',
      '    top = top {2} 1',
      '    stack[{3}] = value',
      'END IF',
    ],
    blanks: [
      { options: ['!=', '==', '<', '>'], correctIndex: 1 },
      { options: ['+', '-', '*', '/'], correctIndex: 0 },
      { options: ['MAX', 'value', 'top', '0'], correctIndex: 2 },
    ],
    hint: 'Check for full first, then move top up before you store.',
    explanation:
      'A stack of size MAX is full when top is on the last index, MAX - 1. If it is not full, move top up by one, then store the value at stack[top].',
  },
  {
    id: 'ST8',
    topic: 'stack',
    difficulty: 'Medium',
    type: 'fill-blank',
    question: 'Complete the pseudocode for pop on the same stack. It returns the removed value.',
    lines: [
      'IF top {1} -1 THEN',
      '    DISPLAY "Stack underflow"',
      'ELSE',
      '    value = stack[{2}]',
      '    top = top {3} 1',
      '    RETURN value',
      'END IF',
    ],
    blanks: [
      { options: ['==', '!=', '>', '<'], correctIndex: 0 },
      { options: ['0', 'MAX', 'top', 'value'], correctIndex: 2 },
      { options: ['+', '-', '*', '/'], correctIndex: 1 },
    ],
    hint: 'Save the value before you move top down.',
    explanation:
      'An empty stack has top == -1, so popping it is an underflow. Otherwise save stack[top], move top down by one, then return the saved value. If you moved top first, you would return the wrong value.',
  },
  {
    id: 'QU1',
    topic: 'queue',
    difficulty: 'Easy',
    type: 'multiple-choice',
    question: 'Which rule does a queue follow?',
    options: ['Last in, first out', 'Largest value first', 'First in, first out', 'Random order'],
    correctIndex: 2,
    hint: 'Think of people waiting in a line.',
    explanation: 'A queue is FIFO: the value that joined first leaves first.',
  },
  {
    id: 'QU2',
    topic: 'queue',
    difficulty: 'Easy',
    type: 'multiple-choice',
    question: 'You enqueue 1, enqueue 2, enqueue 3, then dequeue. Which value does dequeue return?',
    options: ['1', '2', '3', 'Nothing'],
    correctIndex: 0,
    hint: 'Dequeue works on the front of the queue.',
    explanation:
      '1 joined first, so it is at the front. Dequeue removes and returns it, leaving 2 and 3.',
  },
  {
    id: 'QU3',
    topic: 'queue',
    difficulty: 'Easy',
    type: 'multiple-choice',
    question: 'At which end does enqueue add a new value?',
    options: ['The front', 'The middle', 'Wherever there is space', 'The rear'],
    correctIndex: 3,
    hint: 'New people join the back of a line.',
    explanation: 'New values join at the rear. Values leave from the front.',
  },
  {
    id: 'QU4',
    topic: 'queue',
    difficulty: 'Medium',
    type: 'multiple-choice',
    question:
      'Start with an empty queue: enqueue 4, enqueue 7, dequeue, enqueue 9, enqueue 2, dequeue. What does the queue hold, from front to rear?',
    options: ['7, 9, 2', '9, 2', '4, 7', '2, 9'],
    correctIndex: 1,
    hint: 'These are the same steps as the stack question, but dequeue removes from the front.',
    explanation:
      'enqueue 4 gives [4]; enqueue 7 gives [4, 7]; dequeue removes 4 giving [7]; enqueue 9 gives [7, 9]; enqueue 2 gives [7, 9, 2]; dequeue removes 7 giving [9, 2].',
  },
  {
    id: 'QU5',
    topic: 'queue',
    difficulty: 'Easy',
    type: 'multiple-choice',
    question: 'A queue holds 6, 3, 8 (front to rear). What does peek return?',
    options: ['6', '3', '8', 'Nothing'],
    correctIndex: 0,
    hint: 'Peek looks at the front.',
    explanation: 'Peek shows the front value without removing it. The front is 6.',
  },
  {
    id: 'QU6',
    topic: 'queue',
    difficulty: 'Medium',
    type: 'multiple-choice',
    question: 'What happens when you dequeue an empty queue?',
    options: [
      'It returns 0',
      'The rear moves back one place',
      'Queue underflow: there is nothing to remove, so it is an error',
      'The queue becomes full',
    ],
    correctIndex: 2,
    hint: 'Can you take someone from an empty line?',
    explanation:
      'Dequeuing an empty queue is an underflow error. That is why isEmpty is checked before a dequeue.',
  },
  {
    id: 'QU7',
    topic: 'queue',
    difficulty: 'Medium',
    type: 'fill-blank',
    question:
      'Complete the pseudocode for enqueue on an array-based queue. The array is queue, its size is MAX, front is the index of the first value and rear is the index of the last value. At the start front = 0 and rear = -1.',
    lines: [
      'IF rear == {1} THEN',
      '    DISPLAY "Queue overflow"',
      'ELSE',
      '    rear = rear {2} 1',
      '    queue[{3}] = value',
      'END IF',
    ],
    blanks: [
      { options: ['MAX', 'MAX - 1', 'front', '0'], correctIndex: 1 },
      { options: ['+', '-', '*', '/'], correctIndex: 0 },
      { options: ['front', 'MAX', '0', 'rear'], correctIndex: 3 },
    ],
    hint: 'New values join at the rear.',
    explanation:
      'The queue is full when rear is on the last index, MAX - 1. Otherwise move rear forward by one and store the new value at queue[rear].',
  },
  {
    id: 'QU8',
    topic: 'queue',
    difficulty: 'Medium',
    type: 'fill-blank',
    question:
      'Complete the pseudocode for dequeue on the same queue. The queue is empty when rear is behind front. It returns the removed value.',
    lines: [
      'IF rear {1} front THEN',
      '    DISPLAY "Queue underflow"',
      'ELSE',
      '    value = queue[{2}]',
      '    front = front {3} 1',
      '    RETURN value',
      'END IF',
    ],
    blanks: [
      { options: ['<', '>', '==', '!='], correctIndex: 0 },
      { options: ['rear', 'front', '0', 'MAX'], correctIndex: 1 },
      { options: ['-', '+', '*', '/'], correctIndex: 1 },
    ],
    hint: 'A dequeue takes from the front, then front moves forward.',
    explanation:
      'Values leave from the front. If rear is behind front, the queue is empty, so dequeuing is an underflow. Otherwise save queue[front], move front forward by one, and return the saved value.',
  },
];

export function questionsForTopic(topic: TopicId): PracticeQuestion[] {
  return QUESTIONS.filter((q) => q.topic === topic);
}
