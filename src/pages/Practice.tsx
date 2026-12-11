import { useEffect, useState } from 'react';
import { QUESTIONS, questionsForTopic } from './practiceQuestions';
import type { PracticeQuestion, TopicId } from './practiceQuestions';
import { markFillBlank, scoreCopy, scoreTopic } from './practiceScore';

const SOLVED_KEY = 'structura-practice-solved';
const MISSED_KEY = 'structura-practice-missed';

const TOPICS: Array<{ id: TopicId; name: string; subtitle: string; playground: string }> = [
  {
    id: 'linked-list',
    name: 'Linked Lists',
    subtitle: 'Nodes, pointers and connections',
    playground: '#/playground/linked-list',
  },
  { id: 'stack', name: 'Stacks', subtitle: 'Push, pop and LIFO', playground: '#/playground/stack' },
  {
    id: 'queue',
    name: 'Queues',
    subtitle: 'Enqueue, dequeue and FIFO',
    playground: '#/playground/queue',
  },
];

const LETTERS = ['A', 'B', 'C', 'D'];

const RING_RADIUS = 52;
const RING_LENGTH = 2 * Math.PI * RING_RADIUS;

type Status = 'pending' | 'correct' | 'wrong';

type View = 'question' | 'results';

function readIds(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is string => typeof id === 'string');
  } catch {
    return [];
  }
}

function writeIds(key: string, ids: string[]): void {
  try {
    localStorage.setItem(key, JSON.stringify(ids));
  } catch {
    /* storage blocked, keep working in memory */
  }
}

function clearIds(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {
    /* ignore */
  }
}

function firstUnsolvedIndex(topic: TopicId, solved: string[]): number {
  return questionsForTopic(topic).findIndex((q) => !solved.includes(q.id));
}

function bootState() {
  const solved = readIds(SOLVED_KEY);
  const start = firstUnsolvedIndex('linked-list', solved);
  return {
    solved,
    missed: readIds(MISSED_KEY),
    index: start === -1 ? 0 : start,
    view: (start === -1 ? 'results' : 'question') as View,
  };
}

export default function Practice() {
  const [boot] = useState(bootState);
  const [topic, setTopic] = useState<TopicId>('linked-list');
  const [index, setIndex] = useState(boot.index);
  const [view, setView] = useState<View>(boot.view);
  const [picked, setPicked] = useState<number | null>(null);
  const [checkedNow, setCheckedNow] = useState(false);
  const [solved, setSolved] = useState<string[]>(boot.solved);
  const [missed, setMissed] = useState<string[]>(boot.missed);
  const [openPanel, setOpenPanel] = useState<'hint' | 'explanation' | null>(null);
  const [choices, setChoices] = useState<Record<string, Array<number | null>>>({});
  const [checkedIds, setCheckedIds] = useState<string[]>([]);

  useEffect(() => {
    writeIds(SOLVED_KEY, solved);
  }, [solved]);

  useEffect(() => {
    writeIds(MISSED_KEY, missed);
  }, [missed]);

  const list = questionsForTopic(topic);
  const question: PracticeQuestion = list[index];
  const status: Status = solved.includes(question.id)
    ? 'correct'
    : missed.includes(question.id)
      ? 'wrong'
      : 'pending';
  const isSolved = status === 'correct';
  const chosen = question.type === 'fill-blank' ? (choices[question.id] ?? []) : [];
  const allChosen =
    question.type === 'fill-blank' && question.blanks.every((_, i) => chosen[i] != null);
  const fillChecked = checkedIds.includes(question.id);
  const unlocked = question.type === 'fill-blank' ? isSolved || fillChecked : status !== 'pending';
  const isLast = index === list.length - 1;

  const total = QUESTIONS.length;
  const solvedCount = QUESTIONS.filter((q) => solved.includes(q.id)).length;
  const percent = total === 0 ? 0 : Math.round((solvedCount / total) * 100);
  const explored = TOPICS.filter((t) =>
    QUESTIONS.some(
      (q) => q.topic === t.id && (solved.includes(q.id) || missed.includes(q.id)),
    ),
  ).length;

  const score = scoreTopic(
    list.map((q) => q.id),
    solved,
    missed,
  );
  const copy = scoreCopy(score.solved, score.total);
  const allSolved = score.total > 0 && score.solved === score.total;
  const topicPos = TOPICS.findIndex((t) => t.id === topic);
  const nextTopic = topicPos >= 0 && topicPos < TOPICS.length - 1 ? TOPICS[topicPos + 1] : null;

  function statusOf(q: PracticeQuestion): Status {
    if (solved.includes(q.id)) return 'correct';
    if (missed.includes(q.id)) return 'wrong';
    return 'pending';
  }

  function goQuestion(next: number) {
    setIndex(next);
    setPicked(null);
    setCheckedNow(false);
    setView('question');
  }

  function openTopic(id: TopicId) {
    const start = firstUnsolvedIndex(id, solved);
    setTopic(id);
    setOpenPanel(null);
    if (start === -1) {
      setIndex(0);
      setPicked(null);
      setCheckedNow(false);
      setView('results');
      return;
    }
    goQuestion(start);
  }

  function check() {
    if (question.type === 'multiple-choice') {
      if (picked === null) return;
      setCheckedNow(true);
      if (picked === question.correctIndex) {
        if (!solved.includes(question.id)) {
          setSolved((prev) => [...prev, question.id]);
        }
      } else if (!missed.includes(question.id)) {
        setMissed((prev) => [...prev, question.id]);
      }
      return;
    }

    const pickedBlanks = question.blanks.map((_, i) => chosen[i] ?? null);
    if (pickedBlanks.some((choice) => choice === null)) return;
    if (!checkedIds.includes(question.id)) {
      setCheckedIds((prev) => [...prev, question.id]);
    }
    const marks = markFillBlank(question, pickedBlanks);
    if (marks.allCorrect) {
      if (!solved.includes(question.id)) {
        setSolved((prev) => [...prev, question.id]);
      }
    } else if (!missed.includes(question.id)) {
      setMissed((prev) => [...prev, question.id]);
    }
  }

  function setChoice(blankIndex: number, value: number) {
    if (question.type !== 'fill-blank') return;
    setChoices((prev) => {
      const next = [...(prev[question.id] ?? [])];
      next[blankIndex] = value;
      return { ...prev, [question.id]: next };
    });
  }

  function next() {
    if (isLast) {
      setPicked(null);
      setCheckedNow(false);
      setView('results');
      return;
    }
    goQuestion(index + 1);
  }

  function retryUnsolved() {
    const start = firstUnsolvedIndex(topic, solved);
    goQuestion(start === -1 ? 0 : start);
  }

  function retakeTopic() {
    const ids = list.map((q) => q.id);
    setSolved((prev) => prev.filter((id) => !ids.includes(id)));
    setMissed((prev) => prev.filter((id) => !ids.includes(id)));
    setOpenPanel(null);
    goQuestion(0);
  }

  function resetProgress() {
    setSolved([]);
    setMissed([]);
    setTopic('linked-list');
    setOpenPanel(null);
    clearIds(SOLVED_KEY);
    clearIds(MISSED_KEY);
    goQuestion(0);
  }

  const topicMeta = TOPICS.find((t) => t.id === topic)!;

  return (
    <div className="practice">
      {/* header part */}
      <section className="practice-head">
        <span className="practice-label">Practice</span>
        <h1 className="practice-h1">
          Practice <span className="practice-h1-green">Arena</span>
        </h1>
        <p className="practice-sub">Challenge yourself. Strengthen your understanding.</p>
      </section>

      {/* stats part */}
      <section className="practice-stats">
        <div className="practice-stats-row">
          <div className="practice-stat">
            <span className="practice-stat-value">{solvedCount}</span>
            <span className="practice-stat-label">Solved</span>
          </div>
          <div className="practice-stat">
            <span className="practice-stat-value">{total - solvedCount}</span>
            <span className="practice-stat-label">Remaining</span>
          </div>
          <div className="practice-stat">
            <span className="practice-stat-value">
              {explored}
              <span className="practice-stat-of">/3</span>
            </span>
            <span className="practice-stat-label">Topics Explored</span>
          </div>

          <div className="practice-progress-wrap">
            <div
              className="practice-progress"
              role="progressbar"
              aria-valuenow={percent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Progress"
            >
              <div className="practice-progress-fill" style={{ width: `${percent}%` }} />
            </div>
            <span className="practice-progress-pct">{percent}%</span>
          </div>

          <button type="button" className="btn-ghost practice-reset" onClick={resetProgress}>
            Reset progress
          </button>
        </div>
      </section>

      <div className="practice-grid">
        {/* topics part */}
        <aside className="panel practice-panel practice-topics">
          <span className="practice-label">DSA Topics</span>
          <div className="practice-topic-list">
            {TOPICS.map((t) => {
              const qs = questionsForTopic(t.id);
              const done = qs.filter((q) => solved.includes(q.id)).length;
              const complete = done === qs.length;
              const active = t.id === topic;
              return (
                <button
                  key={t.id}
                  type="button"
                  className={`practice-topic${active ? ' is-active' : ''}`}
                  aria-pressed={active}
                  onClick={() => openTopic(t.id)}
                >
                  <span className="practice-topic-name">{t.name}</span>
                  <span className="practice-topic-sub">{t.subtitle}</span>
                  <span className={`practice-topic-count${complete ? ' is-complete' : ''}`}>
                    {complete && (
                      <span className="practice-topic-check" aria-hidden="true">
                        ✓{' '}
                      </span>
                    )}
                    {done}/{qs.length}
                  </span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* question part */}
        {view === 'results' ? (
          <section className="panel practice-panel practice-results">
            <div
              className="practice-ring"
              role="img"
              aria-label={`Score ${score.solved} of ${score.total}`}
            >
              <svg viewBox="0 0 120 120" aria-hidden="true">
                <circle className="practice-ring-track" cx="60" cy="60" r={RING_RADIUS} />
                <circle
                  className="practice-ring-fill"
                  cx="60"
                  cy="60"
                  r={RING_RADIUS}
                  strokeDasharray={RING_LENGTH}
                  strokeDashoffset={
                    RING_LENGTH * (1 - score.solved / Math.max(1, score.total))
                  }
                />
              </svg>
              <span className="practice-ring-score">
                {score.solved}
                <span className="practice-ring-of"> / {score.total}</span>
              </span>
            </div>

            <div className="practice-results-copy">
              <h2 className="practice-results-title">{copy.heading}</h2>
              <p className="practice-results-message">{copy.message}</p>
              <p className="practice-firsttry">
                {score.firstTry} on the first try
              </p>
            </div>

            <ol className="practice-results-list">
              {list.map((q, i) => {
                const done = solved.includes(q.id);
                return (
                  <li key={q.id} className="practice-results-item">
                    <span className="practice-results-q">Q{i + 1}</span>
                    <span className="practice-results-text">{q.question}</span>
                    <span
                      className={`practice-results-status is-${done ? 'done' : 'not'}`}
                    >
                      {done ? 'Correct' : 'Not yet'}
                    </span>
                  </li>
                );
              })}
            </ol>

            <div className="practice-actions">
              {!allSolved && (
                <button
                  type="button"
                  className="btn-primary practice-btn"
                  onClick={retryUnsolved}
                >
                  Retry unsolved
                </button>
              )}
              <button type="button" className="btn-ghost practice-btn" onClick={retakeTopic}>
                Retake topic
              </button>
              {nextTopic ? (
                <button
                  type="button"
                  className="btn-ghost practice-btn"
                  onClick={() => openTopic(nextTopic.id)}
                >
                  Next topic
                </button>
              ) : (
                <a className="btn-ghost practice-btn" href="#/playground">
                  Explore Playground
                </a>
              )}
              <a className="practice-link practice-results-link" href={topicMeta.playground}>
                Try it in the Playground
              </a>
            </div>
          </section>
        ) : (
          <section className="panel practice-panel practice-question">
            <div className="practice-question-head">
              <div>
                <span className="practice-label">{topicMeta.name}</span>
                <span className="practice-chip">{question.difficulty}</span>
                {question.type === 'fill-blank' && (
                  <span className="practice-chip">Fill in the blanks</span>
                )}
              </div>
              <span className="practice-qnum" aria-hidden="true">
                <span className="practice-qnum-value">
                  {String(index + 1).padStart(2, '0')}
                </span>
                .
              </span>
            </div>

            <div className="practice-question-body" key={question.id}>
              <p className="practice-question-text">{question.question}</p>

              {question.type === 'multiple-choice' ? (
                <>
                  <div className="practice-options" role="group" aria-label="Answer options">
                    {question.options.map((option, i) => {
                      const isPicked = picked === i;
                      const correctPick = isSolved && i === question.correctIndex;
                      const wrongPick = !isSolved && checkedNow && isPicked;
                      return (
                        <button
                          key={option}
                          type="button"
                          className={`practice-option${isPicked ? ' is-picked' : ''}${
                            correctPick ? ' is-correct' : ''
                          }${wrongPick ? ' is-wrong' : ''}`}
                          aria-pressed={isPicked}
                          disabled={isSolved}
                          onClick={() => setPicked(i)}
                        >
                          <span className="practice-option-letter">{LETTERS[i]}</span>
                          <span className="practice-option-text">{option}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="practice-feedback" aria-live="polite">
                    {isSolved && (
                      <span className="practice-feedback-ok">Correct. Nice work.</span>
                    )}
                    {!isSolved && checkedNow && (
                      <span className="practice-feedback-bad">Not quite, try again</span>
                    )}
                  </div>
                </>
              ) : (
                <div className="practice-fill">
                  <div className="practice-code">
                    {question.lines.map((line, lineIndex) => (
                      <div className="practice-code-line" key={`${question.id}-${lineIndex}`}>
                        <span className="practice-code-num" aria-hidden="true">
                          {lineIndex + 1}
                        </span>
                        <span className="practice-code-text">
                          {line.split(/(\{\d+\})/).map((part, partIndex) => {
                            const marker = /^\{(\d+)\}$/.exec(part);
                            if (!marker) return <span key={partIndex}>{part}</span>;
                            const blankIndex = Number(marker[1]) - 1;
                            const blank = question.blanks[blankIndex];
                            const selected = isSolved ? blank.correctIndex : chosen[blankIndex];
                            const marked = fillChecked && !isSolved && selected != null;
                            const state = !marked
                              ? ''
                              : selected === blank.correctIndex
                                ? ' is-correct'
                                : ' is-wrong';
                            return (
                              <select
                                key={partIndex}
                                className={`practice-blank${state}`}
                                aria-label={`Blank ${blankIndex + 1}, line ${lineIndex + 1}`}
                                value={selected == null ? '' : String(selected)}
                                disabled={isSolved}
                                onChange={(event) => setChoice(blankIndex, Number(event.target.value))}
                              >
                                <option value="">choose</option>
                                {blank.options.map((option, optionIndex) => (
                                  <option key={option} value={optionIndex}>
                                    {option}
                                  </option>
                                ))}
                              </select>
                            );
                          })}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="practice-feedback" aria-live="polite">
                    {isSolved && (
                      <span className="practice-feedback-ok">Correct. Nice work.</span>
                    )}
                    {!isSolved && fillChecked && (
                      <span className="practice-feedback-bad">Not quite, try again</span>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="practice-actions">
              <button
                type="button"
                className="btn-primary practice-btn"
                onClick={check}
                disabled={
                  isSolved || (question.type === 'multiple-choice' ? picked === null : !allChosen)
                }
              >
                Check answer
              </button>
              <button type="button" className="btn-ghost practice-btn" onClick={next}>
                {isLast ? 'See results' : 'Next question'}
              </button>
            </div>
          </section>
        )}

        {/* side part */}
        <aside className="practice-side">
          <section className="panel practice-panel">
            <span className="practice-label">Questions</span>
            <ol className="practice-qlist">
              {list.map((q, i) => {
                const st = statusOf(q);
                return (
                  <li key={q.id}>
                    <button
                      type="button"
                      className={`practice-qitem${i === index ? ' is-active' : ''}`}
                      onClick={() => goQuestion(i)}
                    >
                      <span className="practice-qitem-name">Q{i + 1}</span>
                      <span className={`practice-qitem-status is-${st}`}>
                        {st === 'correct' ? 'Correct' : st === 'wrong' ? 'Try again' : 'Pending'}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </section>

          <section className="panel practice-panel practice-collapse">
            <button
              type="button"
              className="practice-collapse-head"
              aria-expanded={openPanel === 'hint'}
              onClick={() => setOpenPanel(openPanel === 'hint' ? null : 'hint')}
            >
              <span className="practice-label">Hint</span>
              <span className="practice-collapse-icon" aria-hidden="true">
                {openPanel === 'hint' ? '−' : '+'}
              </span>
            </button>
            {openPanel === 'hint' && <p className="practice-copy">{question.hint}</p>}
          </section>

          <section className="panel practice-panel practice-collapse">
            <button
              type="button"
              className="practice-collapse-head"
              aria-expanded={openPanel === 'explanation'}
              onClick={() => setOpenPanel(openPanel === 'explanation' ? null : 'explanation')}
            >
              <span className="practice-label">Explanation</span>
              <span className="practice-collapse-icon" aria-hidden="true">
                {openPanel === 'explanation' ? '−' : '+'}
              </span>
            </button>

            {!unlocked && <p className="practice-locked">Check an answer to unlock</p>}

            {unlocked && openPanel === 'explanation' && (
              <div className="practice-copy">
                <p>{question.explanation}</p>
                <a className="practice-link" href={topicMeta.playground}>
                  Try it in the Playground
                </a>
              </div>
            )}
          </section>
        </aside>
      </div>

      {/* closing part */}
      <section className="home-final practice-final">
        <div className="panel home-final-panel">
          <h2 className="home-final-title">Stop memorising. Start understanding.</h2>
          <a className="btn-primary home-btn" href="#/playground">
            Explore Playground
          </a>
        </div>
      </section>

      {/* footer part */}
      <footer className="home-footer">
        <span className="home-wordmark">Structura</span>
        <span className="home-footer-note">Visualise • Practice • Master</span>
      </footer>
    </div>
  );
}
