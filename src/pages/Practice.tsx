import { useEffect, useState } from 'react';
import { QUESTIONS, questionsForTopic } from './practiceQuestions';
import type { PracticeQuestion, TopicId } from './practiceQuestions';

const SOLVED_KEY = 'structura-practice-solved';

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

type Status = 'pending' | 'correct' | 'wrong';

function readSolved(): string[] {
  try {
    const raw = localStorage.getItem(SOLVED_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is string => typeof id === 'string');
  } catch {
    return [];
  }
}

function writeSolved(ids: string[]): void {
  try {
    localStorage.setItem(SOLVED_KEY, JSON.stringify(ids));
  } catch {
    /* storage blocked, keep working in memory */
  }
}

function clearSolved(): void {
  try {
    localStorage.removeItem(SOLVED_KEY);
  } catch {
    /* ignore */
  }
}

export default function Practice() {
  const [topic, setTopic] = useState<TopicId>('linked-list');
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [solved, setSolved] = useState<string[]>(readSolved);
  const [attempted, setAttempted] = useState<string[]>([]);
  const [openPanel, setOpenPanel] = useState<'hint' | 'explanation' | null>(null);

  useEffect(() => {
    writeSolved(solved);
  }, [solved]);

  const list = questionsForTopic(topic);
  const question: PracticeQuestion = list[index];
  const status: Status = solved.includes(question.id)
    ? 'correct'
    : attempted.includes(question.id)
      ? 'wrong'
      : 'pending';
  const isSolved = status === 'correct';
  const unlocked = status !== 'pending';

  const total = QUESTIONS.length;
  const solvedCount = QUESTIONS.filter((q) => solved.includes(q.id)).length;
  const percent = total === 0 ? 0 : Math.round((solvedCount / total) * 100);
  const explored = TOPICS.filter((t) =>
    QUESTIONS.some(
      (q) => q.topic === t.id && (solved.includes(q.id) || attempted.includes(q.id)),
    ),
  ).length;

  function statusOf(q: PracticeQuestion): Status {
    if (solved.includes(q.id)) return 'correct';
    if (attempted.includes(q.id)) return 'wrong';
    return 'pending';
  }

  function selectTopic(id: TopicId) {
    setTopic(id);
    setIndex(0);
    setPicked(null);
    setOpenPanel(null);
  }

  function selectQuestion(next: number) {
    setIndex(next);
    setPicked(null);
  }

  function check() {
    if (picked === null) return;
    if (!attempted.includes(question.id)) {
      setAttempted((prev) => [...prev, question.id]);
    }
    if (picked === question.correctIndex && !solved.includes(question.id)) {
      setSolved((prev) => [...prev, question.id]);
    }
  }

  function next() {
    setIndex((prev) => (prev + 1) % list.length);
    setPicked(null);
  }

  function resetProgress() {
    setSolved([]);
    setAttempted([]);
    setPicked(null);
    clearSolved();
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
              const active = t.id === topic;
              return (
                <button
                  key={t.id}
                  type="button"
                  className={`practice-topic${active ? ' is-active' : ''}`}
                  aria-pressed={active}
                  onClick={() => selectTopic(t.id)}
                >
                  <span className="practice-topic-name">{t.name}</span>
                  <span className="practice-topic-sub">{t.subtitle}</span>
                  <span className="practice-topic-count">
                    {done}/{qs.length}
                  </span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* question part */}
        <section className="panel practice-panel practice-question">
          <div className="practice-question-head">
            <div>
              <span className="practice-label">{topicMeta.name}</span>
              <span className="practice-chip">{question.difficulty}</span>
            </div>
            <span className="practice-qnum" aria-hidden="true">
              <span className="practice-qnum-value">{String(index + 1).padStart(2, '0')}</span>.
            </span>
          </div>

          <div className="practice-question-body" key={question.id}>
            <p className="practice-question-text">{question.question}</p>

            <div className="practice-options" role="group" aria-label="Answer options">
              {question.options.map((option, i) => {
                const isPicked = picked === i;
                const correctPick = isPicked && isSolved;
                const wrongPick = isPicked && status === 'wrong';
                return (
                  <button
                    key={option}
                    type="button"
                    className={`practice-option${isPicked ? ' is-picked' : ''}${
                      correctPick ? ' is-correct' : ''
                    }${wrongPick ? ' is-wrong' : ''}`}
                    aria-pressed={isPicked}
                    onClick={() => setPicked(i)}
                  >
                    <span className="practice-option-letter">{LETTERS[i]}</span>
                    <span className="practice-option-text">{option}</span>
                  </button>
                );
              })}
            </div>

            <div className="practice-feedback" aria-live="polite">
              {isSolved && <span className="practice-feedback-ok">Correct. Nice work.</span>}
              {status === 'wrong' && (
                <span className="practice-feedback-bad">Not quite, try again</span>
              )}
            </div>
          </div>

          <div className="practice-actions">
            <button
              type="button"
              className="btn-primary practice-btn"
              onClick={check}
              disabled={picked === null || isSolved}
            >
              Check answer
            </button>
            <button type="button" className="btn-ghost practice-btn" onClick={next}>
              Next question
            </button>
          </div>
        </section>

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
                      onClick={() => selectQuestion(i)}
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
