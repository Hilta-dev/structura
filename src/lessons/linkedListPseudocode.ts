// Course-style pseudocode for singly linked list operations.
// Follows DSA521S Linked List notes exactly.
// codeLine values in linkedList.ts refer to 1-based line numbers within each array.

export const insertAtBeginningPseudocode: readonly string[] = [
  'DISPLAY "Enter the data you want to insert"',  // 1
  'GET newNode -> data',                           // 2
  'newNode -> next = head',                        // 3
  'head = newNode',                                // 4
];

/** @deprecated use insertAtBeginningPseudocode */
export const insertAtBeginningPseudocode_v1 = insertAtBeginningPseudocode;

export const insertAtEndPseudocode: readonly string[] = [
  'newNode = 400',                                 // 1
  'DISPLAY "Enter the data you want to insert"',  // 2
  'GET newNode -> data',                           // 3
  'newNode -> next = NULL',                        // 4
  'IF(head == NULL) THEN',                         // 5
  '   head = newNode',                             // 6
  'ELSE',                                          // 7
  '   temp = head',                                // 8
  '   WHILE(temp -> next != NULL)',                // 9
  '      temp = temp -> next',                     // 10
  '   ENDWHILE',                                   // 11
  '   temp -> next = newNode',                     // 12
  'ENDIF',                                         // 13
];

export const insertAtPositionPseudocode: readonly string[] = [
  'newNode = 400',                                              // 1
  'i = 1',                                                      // 2
  'DISPLAY "Enter the position to insert the data"',           // 3
  'GET position',                                               // 4
  'IF(position < 1 OR position > listLength) THEN',            // 5
  '   DISPLAY "Invalid position!"',                            // 6
  'ELSE',                                                       // 7
  '   temp = head',                                             // 8
  '   WHILE(i < position)',                                     // 9
  '      temp = temp -> next',                                  // 10
  '      i = i + 1',                                           // 11
  '   ENDWHILE',                                                // 12
  '   DISPLAY "Enter the data you want to insert"',            // 13
  '   GET newNode -> data',                                     // 14
  '   newNode -> next = temp -> next',                          // 15
  '   temp -> next = newNode',                                  // 16
  'ENDIF',                                                      // 17
];

/** @deprecated alias kept for backward compatibility with existing UI imports */
export const insertAfterPositionPseudocode = insertAtPositionPseudocode;

export const deleteAtBegPseudocode: readonly string[] = [
  'IF(head == NULL) THEN',                                     // 1
  '   DISPLAY "List is empty!"',                              // 2
  'ELSE',                                                      // 3
  '   temp = head',                                           // 4
  '   head = head -> next',                                   // 5
  '   temp = free',                                           // 6
  'ENDIF',                                                     // 7
];

/** @deprecated alias kept for backward compatibility with existing UI imports */
export const deleteAtBeginningPseudocode = deleteAtBegPseudocode;

export const deleteAtEndPseudocode: readonly string[] = [
  'IF(head == NULL) THEN',                                     // 1
  '   DISPLAY "List is empty!"',                              // 2
  'ELSE',                                                      // 3
  '   temp = head',                                           // 4
  '   WHILE(temp -> next != NULL)',                           // 5
  '      prevNode = temp',                                    // 6
  '      temp = temp -> next',                                // 7
  '   ENDWHILE',                                              // 8
  '   IF(temp == head) THEN',                                 // 9
  '      head = NULL',                                        // 10
  '   ELSE',                                                  // 11
  '      prevNode -> next = NULL',                            // 12
  '   ENDIF',                                                 // 13
  '   temp = free',                                           // 14
  'ENDIF',                                                     // 15
];

export const deleteAtGivenPosPseudocode: readonly string[] = [
  'temp = head',                                               // 1
  'i = 1',                                                     // 2
  'DISPLAY "Enter position where you want to delete"',        // 3
  'GET position',                                              // 4
  'IF(position < 1 OR position > listLength) THEN',           // 5
  '   DISPLAY "Invalid position!"',                           // 6
  'ELSE',                                                      // 7
  '   IF(position == 1) THEN',                                 // 8
  '      deleteAtBeg()',                                       // 9
  '   ELSE',                                                   // 10
  '      WHILE(i < position - 1)',                             // 11
  '         temp = temp -> next',                              // 12
  '         i = i + 1',                                       // 13
  '      ENDWHILE',                                            // 14
  '      nextNode = temp -> next',                             // 15
  '      temp -> next = nextNode -> next',                     // 16
  '      nextNode = free',                                     // 17
  '   ENDIF',                                                  // 18
  'ENDIF',                                                     // 19
];

/** @deprecated alias kept for backward compatibility with existing UI imports */
export const deleteAtPositionPseudocode = deleteAtGivenPosPseudocode;

export const traversePseudocode: readonly string[] = [
  'IF(head == NULL) THEN',                     // 1
  '   DISPLAY "List is empty!"',              // 2
  'ELSE',                                      // 3
  '   temp = head',                           // 4
  '   WHILE(temp != NULL)',                   // 5
  '      DISPLAY temp -> data',              // 6
  '      temp = temp -> next',               // 7
  '   ENDWHILE',                              // 8
  'ENDIF',                                    // 9
];

export const findPseudocode: readonly string[] = [
  'IF(head == NULL) THEN',                              // 1
  '   DISPLAY "List is empty!"',                       // 2
  'ELSE',                                               // 3
  '   temp = head',                                    // 4
  '   position = 1',                                   // 5
  '   found = FALSE',                                  // 6
  '   WHILE(temp != NULL AND found == FALSE)',         // 7
  '      IF(temp -> data == x) THEN',                 // 8
  '         found = TRUE',                             // 9
  '      ELSE',                                        // 10
  '         temp = temp -> next',                      // 11
  '         position = position + 1',                  // 12
  '      ENDIF',                                       // 13
  '   ENDWHILE',                                       // 14
  '   IF(found == TRUE) THEN',                        // 15
  '      DISPLAY "Found at position", position',      // 16
  '   ELSE',                                           // 17
  '      DISPLAY "Not found"',                        // 18
  '   ENDIF',                                          // 19
  'ENDIF',                                             // 20
];
