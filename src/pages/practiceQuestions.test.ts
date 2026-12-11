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

  it('gives every fill blank question one blank per placeholder', () => {
    for (const q of QUESTIONS) {
      if (q.type !== 'fill-blank') continue;
      const placeholders = q.lines.reduce(
        (count, line) => count + (line.match(/\{\d+\}/g) ?? []).length,
        0,
      );
      expect(q.blanks).toHaveLength(placeholders);
    }
  });

  it('gives every fill blank question at least 3 options per blank and a valid correctIndex', () => {
    for (const q of QUESTIONS) {
      if (q.type !== 'fill-blank') continue;
      for (const blank of q.blanks) {
        expect(blank.options.length).toBeGreaterThanOrEqual(3);
        expect(blank.correctIndex).toBeGreaterThanOrEqual(0);
        expect(blank.correctIndex).toBeLessThan(blank.options.length);
        expect(blank.correctIndex % 1).toBe(0);
      }
    }
  });

  it('has both question types', () => {
    expect(QUESTIONS.some((q) => q.type === 'multiple-choice')).toBe(true);
    expect(QUESTIONS.some((q) => q.type === 'fill-blank')).toBe(true);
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
