import { describe, expect, it } from 'vitest';
import { markFillBlank, scoreCopy, scoreTopic } from './practiceScore';
import { questionsForTopic } from './practiceQuestions';
import type { FillBlankQuestion } from './practiceQuestions';

const FILL = questionsForTopic('linked-list').find((q) => q.id === 'LL7') as FillBlankQuestion;

const IDS = ['A1', 'A2', 'A3', 'A4', 'A5', 'A6'];

const COPY = [
  {
    heading: 'Every expert started here.',
    message: 'Explore the Playground, then try again.',
  },
  {
    heading: 'Every expert started here.',
    message: 'Explore the Playground, then try again.',
  },
  {
    heading: 'Every expert started here.',
    message: 'Explore the Playground, then try again.',
  },
  { heading: 'Good start.', message: 'Try the Playground, then retry.' },
  { heading: 'Good start.', message: 'Try the Playground, then retry.' },
  { heading: 'Good start.', message: 'Try the Playground, then retry.' },
  { heading: 'Great work.', message: 'Review the ones you missed.' },
  { heading: 'Great work.', message: 'Review the ones you missed.' },
  { heading: 'Perfect.', message: 'You have mastered this topic.' },
];

describe('scoreTopic', () => {
  it('counts solved questions and the topic total', () => {
    expect(scoreTopic(IDS, ['A1', 'A3', 'A9'], [])).toEqual({
      solved: 2,
      firstTry: 2,
      total: 6,
    });
  });

  it('counts first try only for solved questions never missed', () => {
    expect(scoreTopic(IDS, ['A1', 'A2', 'A3'], ['A2', 'A5'])).toEqual({
      solved: 3,
      firstTry: 2,
      total: 6,
    });
  });

  it('ignores missed questions that were never solved', () => {
    expect(scoreTopic(IDS, [], ['A4'])).toEqual({ solved: 0, firstTry: 0, total: 6 });
  });

  it('handles an empty topic', () => {
    expect(scoreTopic([], [], [])).toEqual({ solved: 0, firstTry: 0, total: 0 });
  });
});

describe('markFillBlank', () => {
  const right = FILL.blanks.map((blank) => blank.correctIndex);

  it('marks every blank correct when all choices are right', () => {
    expect(markFillBlank(FILL, right)).toEqual({
      correct: [true, true],
      allCorrect: true,
    });
  });

  it('marks one wrong choice and leaves the others right', () => {
    const chosen = FILL.blanks.map((blank, i) =>
      i === 0 ? (blank.correctIndex + 1) % blank.options.length : blank.correctIndex,
    );
    expect(markFillBlank(FILL, chosen)).toEqual({
      correct: [false, true],
      allCorrect: false,
    });
  });

  it('treats an unchosen blank as wrong', () => {
    expect(markFillBlank(FILL, [right[0], null])).toEqual({
      correct: [true, false],
      allCorrect: false,
    });
  });
});

describe('scoreCopy', () => {
  it('returns the heading and message for every score in a topic', () => {
    const total = questionsForTopic('linked-list').length;
    expect(COPY).toHaveLength(total + 1);
    for (let score = 0; score <= total; score += 1) {
      expect(scoreCopy(score)).toEqual(COPY[score]);
    }
  });

  it('treats a full score of another size as perfect', () => {
    expect(scoreCopy(4, 4).heading).toBe('Perfect.');
  });
});
