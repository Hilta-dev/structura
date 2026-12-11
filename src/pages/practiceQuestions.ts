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

export type PseudocodeQuestion = QuestionBase & {
  type: 'pseudocode';
  question: string;
  // model answer with line breaks
  modelAnswer: string;
  checklist: string[];
};

export type PracticeQuestion = MultipleChoiceQuestion | PseudocodeQuestion;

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
    type: 'pseudocode',
    question:
      'Write pseudocode to insert a new node holding the value x at the beginning of a singly linked list. The list has a head pointer.',
    modelAnswer: 'newNode ← new Node(x)\nnewNode.next ← head\nhead ← newNode',
    checklist: [
      'Creates a new node that holds x',
      "Sets the new node's next to the current head",
      'Moves head to the new node, after linking (not before)',
    ],
    hint: 'Link the new node to the old head before you move head.',
    explanation:
      'If you move head first, you lose the rest of the list. Point newNode.next at the old head, then set head to newNode. It takes the same few steps for any list size, so it is O(1).',
  },
  {
    id: 'LL8',
    topic: 'linked-list',
    difficulty: 'Medium',
    type: 'pseudocode',
    question:
      'Write pseudocode to traverse a singly linked list and print every value. The list has a head pointer.',
    modelAnswer:
      'current ← head\nWHILE current ≠ NULL DO\n    PRINT current.data\n    current ← current.next\nEND WHILE',
    checklist: [
      'Starts a separate pointer at head (head itself does not move)',
      'Loops until the pointer is NULL',
      'Prints the data, then moves to the next node',
    ],
    hint: 'Use a temporary pointer so head never moves.',
    explanation:
      'A traversal uses its own pointer, current, that starts at head. Each time round the loop it prints the value and follows next. It stops when current is NULL, after the last node. It visits n nodes, so it is O(n).',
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
    type: 'pseudocode',
    question:
      'Write pseudocode for push on an array-based stack. The array is stack, its size is MAX, and top is the index of the top value (top = -1 when the stack is empty).',
    modelAnswer:
      'IF top = MAX - 1 THEN\n    OUTPUT "Stack overflow"\nELSE\n    top ← top + 1\n    stack[top] ← value\nEND IF',
    checklist: [
      'Checks whether the stack is full first (top = MAX - 1)',
      'Reports overflow instead of adding when it is full',
      'Moves top up by one, then stores the value at stack[top]',
    ],
    hint: 'Always check before you add.',
    explanation:
      'A fixed-size stack can run out of room. If top is on the last index, the stack is full and pushing is an overflow. Otherwise move top up one place and store the value there.',
  },
  {
    id: 'ST8',
    topic: 'stack',
    difficulty: 'Medium',
    type: 'pseudocode',
    question:
      'Write pseudocode for pop on the same array-based stack (array stack, size MAX, top = -1 when empty). Return the removed value.',
    modelAnswer:
      'IF top = -1 THEN\n    OUTPUT "Stack underflow"\nELSE\n    value ← stack[top]\n    top ← top - 1\n    RETURN value\nEND IF',
    checklist: [
      'Checks whether the stack is empty first (top = -1)',
      'Saves stack[top] before moving top',
      'Moves top down by one and returns the saved value',
    ],
    hint: 'Save the value before you move top.',
    explanation:
      'Popping an empty stack is an underflow. Otherwise, save the top value, move top down one place, and return the saved value. If you move top first, you would return the wrong value.',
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
    type: 'pseudocode',
    question:
      'Write pseudocode for enqueue on an array-based queue. The array is queue, its size is MAX, front is the index of the first value and rear is the index of the last value (front = 0 and rear = -1 when the queue is empty).',
    modelAnswer:
      'IF rear = MAX - 1 THEN\n    OUTPUT "Queue overflow"\nELSE\n    rear ← rear + 1\n    queue[rear] ← value\nEND IF',
    checklist: [
      'Checks whether the queue is full first (rear = MAX - 1)',
      'Reports overflow instead of adding when it is full',
      'Moves rear up by one, then stores the value at queue[rear]',
    ],
    hint: 'New values join at the rear.',
    explanation:
      'Values are added at the rear. If rear is on the last index, there is no room left, so it is an overflow. Otherwise move rear up one place and store the value there.',
  },
  {
    id: 'QU8',
    topic: 'queue',
    difficulty: 'Medium',
    type: 'pseudocode',
    question:
      'Write pseudocode for dequeue on the same array-based queue (array queue, size MAX, front = 0 and rear = -1 when empty, so the queue is empty when rear < front). Return the removed value.',
    modelAnswer:
      'IF rear < front THEN\n    OUTPUT "Queue underflow"\nELSE\n    value ← queue[front]\n    front ← front + 1\n    RETURN value\nEND IF',
    checklist: [
      'Checks whether the queue is empty first (rear < front)',
      'Saves queue[front] before moving front',
      'Moves front forward by one (not back) and returns the saved value',
    ],
    hint: 'A dequeue takes from the front, then front moves forward.',
    explanation:
      'Values leave from the front. If rear is behind front, the queue is empty and dequeuing is an underflow. Otherwise save the front value, move front forward one place, and return the saved value.',
  },
];

export function questionsForTopic(topic: TopicId): PracticeQuestion[] {
  return QUESTIONS.filter((q) => q.topic === topic);
}
