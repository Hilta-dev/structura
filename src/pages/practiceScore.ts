import { questionsForTopic } from './practiceQuestions';
import type { FillBlankQuestion } from './practiceQuestions';

const QUESTIONS_PER_TOPIC = questionsForTopic('linked-list').length;

export type TopicScore = {
  solved: number;
  firstTry: number;
  total: number;
};

export type ScoreCopy = {
  heading: string;
  message: string;
};

// solved count, first-try count and total for one topic
export function scoreTopic(ids: string[], solved: string[], missed: string[]): TopicScore {
  const solvedCount = ids.filter((id) => solved.includes(id)).length;
  // first try means solved and never checked wrong before
  const firstTry = ids.filter((id) => solved.includes(id) && !missed.includes(id)).length;
  return { solved: solvedCount, firstTry, total: ids.length };
}

export type FillBlankMark = {
  correct: boolean[];
  allCorrect: boolean;
};

// marks each blank, null means the blank was not chosen
export function markFillBlank(
  question: FillBlankQuestion,
  chosen: Array<number | null>,
): FillBlankMark {
  const correct = question.blanks.map((blank, i) => chosen[i] === blank.correctIndex);
  return { correct, allCorrect: correct.length > 0 && correct.every(Boolean) };
}

// heading and message for a score
export function scoreCopy(score: number, total = QUESTIONS_PER_TOPIC): ScoreCopy {
  if (score >= total) {
    return { heading: 'Perfect.', message: 'You have mastered this topic.' };
  }
  if (score / total >= 2 / 3) {
    return { heading: 'Great work.', message: 'Review the ones you missed.' };
  }
  if (score / total >= 1 / 3) {
    return { heading: 'Good start.', message: 'Try the Playground, then retry.' };
  }
  return {
    heading: 'Every expert started here.',
    message: 'Explore the Playground, then try again.',
  };
}
