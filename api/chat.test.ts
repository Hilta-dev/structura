import { describe, expect, it } from 'vitest';
import { validateRequest } from './chat';

function validBody() {
  return {
    messages: [{ role: 'user', content: 'How does push work?' }],
    snapshot: {
      structure: 'stack',
      values: [1, 'two', 3],
      lastOperation: 'Push 3',
      stepNumber: 2,
      totalSteps: 5,
      highlightedLine: 4,
      pseudocode: ['PUSH(value)', 'SET top TO NEWNODE'],
      errorMessage: null,
    },
  };
}

describe('validateRequest', () => {
  it('accepts a valid body', () => {
    expect(validateRequest(validBody())).not.toBeNull();
  });

  it('rejects a body with no pseudocode', () => {
    const body = validBody();
    delete (body.snapshot as { pseudocode?: string[] }).pseudocode;
    expect(validateRequest(body)).toBeNull();
  });

  it('rejects an oversize string', () => {
    const body = validBody();
    body.snapshot.pseudocode = ['x'.repeat(201)];
    expect(validateRequest(body)).toBeNull();
  });

  it('rejects a wrong type for stepNumber', () => {
    const body = validBody();
    (body.snapshot as { stepNumber: unknown }).stepNumber = '2';
    expect(validateRequest(body)).toBeNull();
  });

  it('rejects more than 40 messages', () => {
    const body = validBody();
    body.messages = Array.from({ length: 41 }, () => ({ role: 'user' as const, content: 'hi' }));
    expect(validateRequest(body)).toBeNull();
  });
});
