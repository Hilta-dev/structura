import { describe, expect, it } from 'vitest';
import { QUESTIONS, questionsForTopic } from './practiceQuestions';
import type { TopicId } from './practiceQuestions';

const TOPICS: TopicId[] = ['linked-list', 'stack', 'queue'];

describe('practice questions', () => {
  it('has unique ids', () => {
    const ids = QUESTIONS.map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('gives every question exactly 4 options', () => {
    for (const q of QUESTIONS) {
      expect(q.type).toBe('multiple-choice');
      expect(q.options).toHaveLength(4);
    }
  });

  it('gives every question a valid correctIndex', () => {
    for (const q of QUESTIONS) {
      expect(q.correctIndex).toBeGreaterThanOrEqual(0);
      expect(q.correctIndex).toBeLessThan(4);
      expect(q.correctIndex % 1).toBe(0);
    }
  });

  it('has 6 questions per topic', () => {
    for (const topic of TOPICS) {
      expect(questionsForTopic(topic)).toHaveLength(6);
    }
  });

  it('only uses known topics', () => {
    for (const q of QUESTIONS) {
      expect(TOPICS).toContain(q.topic);
    }
  });
});
