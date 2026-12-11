import { describe, expect, it } from 'vitest';
import { QUESTIONS, questionsForTopic } from './practiceQuestions';
import type { TopicId } from './practiceQuestions';

const TOPICS: TopicId[] = ['linked-list', 'stack', 'queue'];

describe('practice questions', () => {
  it('has unique ids', () => {
    const ids = QUESTIONS.map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('gives every multiple choice question exactly 4 options', () => {
    for (const q of QUESTIONS) {
      if (q.type !== 'multiple-choice') continue;
      expect(q.options).toHaveLength(4);
    }
  });

  it('gives every multiple choice question a valid correctIndex', () => {
    for (const q of QUESTIONS) {
      if (q.type !== 'multiple-choice') continue;
      expect(q.correctIndex).toBeGreaterThanOrEqual(0);
      expect(q.correctIndex).toBeLessThan(4);
      expect(q.correctIndex % 1).toBe(0);
    }
  });

  it('gives every pseudocode question a model answer and at least 3 checklist items', () => {
    for (const q of QUESTIONS) {
      if (q.type !== 'pseudocode') continue;
      expect(q.modelAnswer.trim().length).toBeGreaterThan(0);
      expect(q.checklist.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('has both question types', () => {
    expect(QUESTIONS.some((q) => q.type === 'multiple-choice')).toBe(true);
    expect(QUESTIONS.some((q) => q.type === 'pseudocode')).toBe(true);
  });

  it('has 8 questions per topic', () => {
    for (const topic of TOPICS) {
      expect(questionsForTopic(topic)).toHaveLength(8);
    }
  });

  it('only uses known topics', () => {
    for (const q of QUESTIONS) {
      expect(TOPICS).toContain(q.topic);
    }
  });
});
