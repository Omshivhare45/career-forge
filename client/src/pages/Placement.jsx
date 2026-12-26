import { useAuth } from '../context/AuthContext';
import Storage from '../offline/Storage';
import * as local from '../offline/practice';
import { useState, useEffect, useEffectEvent, useRef } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/axios';
import './Placement.css';

const names = {
  aptitude: 'Quantitative Aptitude',
  reasoning: 'Logical Reasoning',
  verbal: 'Verbal Ability',
};
import { FiBookmark, FiFlag, FiInfo, FiClock } from 'react-icons/fi';
import { formatTime as time, clockSeconds } from './placementClock';
const topic = (t) => t.replaceAll('-', ' ');
const tips = {
  speed: 'Convert all times to one unit before dividing distance by time.',
  simple: 'For compound growth, multiply by (1 + rate/100) once per period.',
  data: 'Check column units and the denominator before comparing values.',
  geometry:
    'Label the known dimensions and eliminate answers with incompatible units.',
  algebra:
    'Substitute the middle option first when the expression is monotonic.',
  number:
    'Use prime factors with minimum powers for HCF and maximum powers for LCM.',
  ratio: 'Represent shares as multiples of a single unknown.',
  percentage:
    'Chain percentage changes using multipliers, keeping the original base explicit.',
  probability: 'Check whether order matters before counting outcomes.',
  time: 'Take the LCM of completion times as total work and subtract outlet rates.',
  visual: 'Track one asymmetric feature through each transformation.',
  sufficiency: 'Test each statement alone before combining them.',
  syllogism: 'Draw the smallest possible sets and look for a counterexample.',
  blood:
    'Sketch each step from a fixed origin, marking generations or compass directions.',
  series: 'Check alternate terms and first differences separately.',
  coding: 'Compare letter positions and test the shift on a second letter.',
  arrangements:
    'Place fixed positions first and group adjacent items into blocks.',
  numerical: 'Reduce repeated cycles by taking the remainder.',
  completion: 'Predict the missing meaning before reading the choices.',
  grammar: 'Remove intervening phrases to check subject and verb agreement.',
  sentence: 'Compare only the words that change between options first.',
  vocabulary: 'Replace the phrase with each choice and check tone and meaning.',
  reading:
    'Locate the supporting sentence and reject choices that extend its claim.',
  para: 'Find the opening noun before matching pronouns and linking words.',
  critical:
    'Try to make each conclusion false while keeping the premises true.',
};
function SetCard({ set, start, open, busy }) {
  const [minutes, setMinutes] = useState(set.durationMinutes);

  const dialog = useRef(null);
  const [expanded, setExpanded] = useState(false);
  const [last] = set.history;
  const previous = set.history.find((item) => !item.active);
  const active = last?.active ? last.mode : null;
  const attempted = set.progress.attempted;
  const resume = () => open(set.id, last.id);
  return (
    <article className="set-row">
      <div className="set-summary">
        <div>
          <h2>{set.title}</h2>
          <span>
            {active
              ? 'In progress'
              : set.progress.completed
                ? 'Completed'
                : attempted
                  ? 'Partial'
                  : 'Not started'}
          </span>
        </div>
        <div>
          <span>
            {attempted}/{set.questionCount} attempted
          </span>
          <progress
            aria-label={set.title + ' attempted'}
            value={attempted}
            max={set.questionCount}
          />
        </div>
        {previous && (
          <small>
            Previous score {previous.correct}/{set.questionCount} ·{' '}
            {previous.accuracy}% accuracy
          </small>
        )}
      </div>
      <div className="set-actions">
        {last && (
          <button
            aria-expanded={expanded}
            title="Attempt history"
            aria-label={'Attempt history for ' + set.title}
            onClick={() => setExpanded(!expanded)}
          >
            <FiClock aria-hidden="true" />
            History
          </button>
        )}
        <button
          className="primary"
          disabled={busy || active === 'mock'}
          title={active === 'mock' ? 'Finish your mock test first' : undefined}
          onClick={
            active === 'practice' ? resume : () => start(set.id, 'practice')
          }
        >
          {active === 'practice' ? 'Resume practice' : 'Practice'}
        </button>
        <button
          disabled={busy || active === 'practice'}
          title={
            active === 'practice' ? 'Finish your practice set first' : undefined
          }
          onClick={
            active === 'mock' ? resume : () => dialog.current.showModal()
          }
        >
          {active === 'mock' ? 'Resume mock' : 'Mock test'}
        </button>
      </div>
      {expanded && (
        <div className="set-history">
          {set.history.map((a) => (
            <button
              key={a.id}
              disabled={busy}
              onClick={() => open(set.id, a.id)}
            >
              <span>
                {new Date(a.started).toLocaleString()} · {a.mode}
              </span>
              <span>
                {a.active
                  ? 'Resume'
                  : a.correct +
                    '/' +
                    set.questionCount +
                    ' · ' +
                    a.accuracy +
                    '%'}{' '}
                · {time(a.seconds)}
              </span>
            </button>
          ))}
        </div>
      )}
      <dialog ref={dialog} aria-label={'Mock test duration for ' + set.title}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            dialog.current.close();
            start(set.id, 'mock', Number(minutes));
          }}
        >
          <h2>{set.title} · Mock test</h2>
          <label>
            Duration in minutes{' '}
            <input
              required
              type="number"
              min="1"
              max="180"
              step="1"
              value={minutes}
              onChange={(e) => setMinutes(e.target.value)}
            />
          </label>
          <p>
            The timer continues if you leave. Your saved answers submit
            automatically when time runs out.
          </p>
          <div className="actions">
            <button type="button" onClick={() => dialog.current.close()}>
              Cancel
            </button>
            <button className="primary" disabled={busy}>
              Start test
            </button>
          </div>
        </form>
      </dialog>
    </article>
  );
}
export default function Placement() {
  const { category } = useParams();
  const { user, offlineId } = useAuth();
  const owner = offlineId || (user?.role === 'student' ? user._id : null);
  return (
    <Section
      key={category + owner}
      category={category}
      owner={owner}
      offline={!!offlineId}
    />
  );
}
function Progress({ rows, detail = false }) {
  const sum = (field) =>
    rows.reduce((n, s) => n + Number(s.progress[field]), 0);
  const total = rows.reduce((n, s) => n + s.questionCount, 0);
  const tried = sum('attempted'),
    graded = sum('graded'),
    right = sum('correct'),
    responses = sum('responses');
  return (
    <div className="bank-progress">
      <span>
        {tried}/{total} attempted
      </span>
      <span>{right} correct</span>
      <span>
        {sum('completed')}/{rows.length} sets complete
      </span>
      {detail && (
        <>
          <span>
            {graded ? Math.round((right * 100) / graded) + '%' : '—'} accuracy
          </span>
          <span>
            {responses ? Math.round(sum('seconds') / responses) + 's' : '—'} avg
          </span>
        </>
      )}
      <progress aria-label="Questions attempted" value={tried} max={total} />
      <span>{Math.round((tried * 100) / total)}%</span>
    </div>
  );
}
function Section({ category, owner, offline }) {
  const [topics, showTopics] = useState(true);
  const [query, search] = useState('');
  const [expanded, expand] = useState(null);
  const [sets, setSets] = useState(null),
    [attempt, setAttempt] = useState(null),
    [index, setIndex] = useState(0),
    [choice, choose] = useState(null),
    [busy, setBusy] = useState(false),
    [message, say] = useState(''),
    [seconds, setSeconds] = useState(0);
  const clock = useRef(null);
  const heading = useRef(null);
  const resultHeading = useRef(null);
  useEffect(() => {
    if (attempt?.id) heading.current?.focus();
  }, [attempt?.id, index]);
  useEffect(() => {
    if (attempt?.active === false) resultHeading.current?.focus();
  }, [attempt?.active, attempt?.id]);
  const base = '/placement/';
  const [retry, refresh] = useState(0);
  function list() {
    refresh((n) => n + 1);
    setAttempt(null);
    say('');
    setSets(null);
  }
  useEffect(() => {
    if (attempt) return;
    let cancelled = false;
    async function load() {
      let remote;
      if (!offline && navigator.onLine) {
        try {
          remote = (
            await api.get(base + category + '?bank=all', { timeout: 5000 })
          ).data;
        } catch (e) {
          if (e.response?.status === 401) {
            window.dispatchEvent(new Event('practice-expired'));
            return;
          }
        }
      }
      const rows = owner
        ? await local.list(owner, category, remote).catch(() => remote)
        : remote;
      if (cancelled) return;
      if (rows) {
        setSets(rows);
        say('');
      } else say('Could not load sets. Connect to prepare offline practice.');
    }
    load();
    window.addEventListener('practice-pulled', load);
    return () => {
      cancelled = true;
      window.removeEventListener('practice-pulled', load);
    };
  }, [category, attempt, owner, offline, retry]);
  const setId = attempt?.setId;
  async function send(action, extra = {}, target = setId) {
    if (busy) return;
    setBusy(true);
    say('');
    try {
      const input = { id: attempt?.id, index, action, ...extra };
      const personal =
        owner &&
        (input.id?.length === 36 ||
          (action === 'start' &&
            (await local.status(owner).catch(() => null))?.count));
      if (personal && action === 'report') {
        await api.post(base + 'offline/report', {
          question: attempt.questions[index].id,
          reason: input.reason,
        });
        say('Report saved.');
        return;
      }
      const data = personal
        ? await local.action(owner, target, input)
        : (await api.post(base + target, input)).data;
      const entering = ['start', 'open'].includes(action);
      if (entering || action === 'navigate' || !data.active) choose(null);
      if (entering || action === 'navigate') setIndex(data.cursor);
      if (entering || !data.active) {
        const now = Date.now();
        clock.current = { attempt: data, receivedAt: now };
        setSeconds(clockSeconds(data, now, now));
      }
      setAttempt(data);
      if (action === 'report') say('Report saved.');
    } catch (e) {
      say(
        e.response?.data?.message ||
          (e.message?.startsWith('Reporting') && e.message) ||
          'Could not save. Check your connection and retry.',
      );
    } finally {
      setBusy(false);
    }
  }
  const tick = useEffectEvent(() => {
    const { attempt: snapshot, receivedAt } = clock.current;
    const value = clockSeconds(snapshot, receivedAt, Date.now());
    setSeconds(value);
    if (snapshot.active && snapshot.mode === 'mock' && !value && !busy)
      send('open');
  });
  useEffect(() => {
    if (!attempt?.active) return;
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [attempt?.active, attempt?.id]);
  const a = attempt,
    q = a?.questions[index],
    mock = a?.mode === 'mock';
  const go = (i) => {
    if (a.active) send('navigate', { index: i });
    else {
      setIndex(i);
      say('');
    }
  };
  const start = (id, mode, minutes) => send('start', { mode, minutes }, id);
  const rows = sets?.filter((s) => Boolean(s.chapterId) === topics) || [];
  const chapters = new Map();
  for (const row of rows) {
    if (
      !topics ||
      !row.chapterTitle.toLowerCase().includes(query.trim().toLowerCase())
    )
      continue;
    if (!chapters.has(row.chapterId)) chapters.set(row.chapterId, []);
    chapters.get(row.chapterId).push(row);
  }
  const card = (s) => (
    <SetCard
      key={s.id}
      busy={busy}
      set={s}
      start={start}
      open={(target, id) => send('open', { id }, target)}
    />
  );
  const locked = q?.correctOptionIndex !== undefined;
  return (
    <div className="placement">
      <div className="actions">
        <span>Placement preparation</span>
        {owner && <Storage compact />}
        {(a || (message && !sets)) && (
          <button disabled={busy} onClick={list}>
            {a ? 'Back to sets' : 'Retry'}
          </button>
        )}
      </div>
      <div className="set-title">
        <h1>{names[category]}</h1>
        {!a && (
          <div className="mode-help">
            <button
              aria-label="About practice and mock tests"
              aria-describedby="mode-tip"
            >
              <FiInfo aria-hidden="true" />
            </button>
            <span role="tooltip" id="mode-tip">
              Practice gives immediate feedback. Mock tests reveal answers after
              submission. Finish one mode before starting another. Accuracy
              counts graded questions only. Chapter accuracy counts each
              question once if ever correct. Average time uses finished
              attempts.
            </span>
          </div>
        )}
      </div>
      <div role="status">{message}</div>
      {!a ? (
        <>
          {!sets && !message && 'Loading sets...'}
          {sets && (
            <>
              <div className="bank-tabs">
                <button aria-pressed={topics} onClick={() => showTopics(true)}>
                  Topic-wise Practice
                </button>
                <button
                  aria-pressed={!topics}
                  onClick={() => showTopics(false)}
                >
                  Mixed Revision
                </button>
              </div>
              <Progress rows={rows} />
              {topics ? (
                <>
                  <input
                    className="chapter-search"
                    type="search"
                    aria-label="Search chapters"
                    placeholder="Search chapters"
                    value={query}
                    onChange={(e) => search(e.target.value)}
                  />
                  {!chapters.size && <p>No matching chapters.</p>}
                  {[...chapters].map(([id, group]) => (
                    <section key={id} className="chapter">
                      <button
                        className="chapter-toggle"
                        aria-expanded={expanded === id}
                        onClick={() => expand(expanded === id ? null : id)}
                      >
                        <strong>{group[0].chapterTitle}</strong>
                        <span aria-hidden="true">
                          {expanded === id ? '−' : '+'}
                        </span>
                      </button>
                      <Progress rows={group} detail />
                      {expanded === id && group.map(card)}
                    </section>
                  ))}
                </>
              ) : (
                rows.map(card)
              )}
            </>
          )}
        </>
      ) : (
        <>
          <div className="set-info">
            <h2>
              {a.chapterTitle && a.chapterTitle + ' · '}
              {a.title} · {mock ? 'Mock test' : 'Practice'}
            </h2>
            {a.active && (
              <span
                role="timer"
                aria-label={mock ? 'Time remaining' : 'Elapsed time'}
              >
                {time(seconds)} {mock ? 'left' : 'elapsed'}
              </span>
            )}
            <span>
              {a.attempted}/{a.questions.length} attempted
            </span>
          </div>
          <progress
            aria-label="Questions attempted"
            value={a.attempted}
            max={a.questions.length}
          />
          {!a.active && (
            <article className="set-result">
              <h2 ref={resultHeading} tabIndex={-1}>
                Result · {a.correct}/{a.questions.length} · {a.accuracy}%
                accuracy
              </h2>
              <p>
                {a.correct} correct · {a.incorrect} incorrect ·{' '}
                {a.questions.length - a.attempted} unattempted ·{' '}
                {time(a.seconds)} elapsed
              </p>
              <button
                disabled={busy}
                onClick={() => start(setId, a.mode, a.minutes)}
              >
                Retry set
              </button>
              <details>
                <summary>Topic performance</summary>
                {a.topics.map((t) => (
                  <p key={t.topic}>
                    {topic(t.topic)} · {t.correct}/{t.total} correct ·{' '}
                    {t.attempted} attempted ·{' '}
                    {t.attempted
                      ? Math.round((t.correct * 100) / t.attempted) + '%'
                      : '—'}{' '}
                    accuracy
                  </p>
                ))}
              </details>
            </article>
          )}
          <div className="workspace">
            <article>
              <div className="actions question-tools">
                <strong ref={heading} tabIndex={-1}>
                  Question {index + 1} of {a.questions.length}
                </strong>
                <button
                  disabled={busy}
                  aria-label="Bookmark question"
                  title={q.bookmarked ? 'Remove bookmark' : 'Bookmark question'}
                  aria-pressed={q.bookmarked}
                  onClick={() => send('bookmark', { enabled: !q.bookmarked })}
                >
                  <FiBookmark aria-hidden="true" />
                </button>
                {a.active && (
                  <button
                    disabled={busy}
                    aria-label="Mark for review"
                    title={
                      a.review.includes(index)
                        ? 'Remove review flag'
                        : 'Mark for review'
                    }
                    aria-pressed={a.review.includes(index)}
                    onClick={() => send('review')}
                  >
                    <FiFlag aria-hidden="true" />
                  </button>
                )}
              </div>
              <fieldset disabled={busy || locked || (mock && !seconds)}>
                <legend>{q.question}</legend>
                {q.options.map((o, i) => {
                  const correct = q.correctOptionIndex === i,
                    wrong = locked && !correct && q.answer === i;
                  return (
                    <label
                      className={
                        'option ' + (correct ? 'right' : wrong ? 'wrong' : '')
                      }
                      key={i}
                    >
                      <input
                        type="radio"
                        className="sr-only"
                        name="answer"
                        checked={(choice ?? q.answer) === i}
                        onChange={() =>
                          mock ? send('answer', { option: i }) : choose(i)
                        }
                      />
                      <span className="letter">{'ABCD'[i]}</span>
                      <span>
                        {o}
                        {correct
                          ? ' · Correct answer'
                          : wrong
                            ? ' · Your answer (incorrect)'
                            : ''}
                      </span>
                    </label>
                  );
                })}
              </fieldset>
              <div aria-live="polite">
                {locked && (
                  <>
                    <h3>
                      {q.answer < 0
                        ? 'Unattempted'
                        : q.answer === q.correctOptionIndex
                          ? 'Correct'
                          : 'Incorrect'}
                    </h3>
                    <p>{q.explanation}</p>
                    {!a.chapterId && (
                      <p>
                        <b>Shortcut</b> ·{' '}
                        {
                          tips[
                            q.topic.startsWith('data-sufficiency')
                              ? 'sufficiency'
                              : q.topic.split('-')[0]
                          ]
                        }
                      </p>
                    )}
                  </>
                )}
              </div>
              <div className="navigation">
                <button disabled={busy || !index} onClick={() => go(index - 1)}>
                  Previous
                </button>
                {!locked && !mock && (
                  <button
                    className="primary"
                    disabled={busy || choice === null}
                    onClick={() => send('answer', { option: choice })}
                  >
                    Submit answer
                  </button>
                )}
                <button
                  disabled={busy || index >= a.questions.length - 1}
                  onClick={() => go(index + 1)}
                >
                  {mock && a.active && q.answer < 0 ? 'Skip' : 'Next'}
                </button>
              </div>
              <footer>
                <p>
                  Original practice question · Preparation relevance only
                  {q.companyTags && ' - ' + q.companyTags.join(', ')}
                </p>
                <button
                  disabled={busy || offline || !navigator.onLine}
                  title={
                    offline || !navigator.onLine
                      ? 'Connect to report a question'
                      : undefined
                  }
                  onClick={() => {
                    const reason = window.prompt(
                      'Describe the issue (up to 500 characters)',
                    );
                    if (reason?.trim()) send('report', { reason });
                  }}
                >
                  Report question
                </button>
              </footer>
            </article>
            <article className="question-panel">
              <h2>{a.active ? 'Questions' : 'Answer review'}</h2>
              <div className="palette">
                {a.questions.map((item, i) => {
                  const state =
                    item.answer < 0
                      ? 'Unattempted'
                      : item.correctOptionIndex === undefined
                        ? 'Answered'
                        : item.answer === item.correctOptionIndex
                          ? 'Correct'
                          : 'Incorrect';
                  const marked = a.review.includes(i);
                  return (
                    <button
                      key={item.id}
                      disabled={busy}
                      aria-current={index === i ? 'step' : undefined}
                      aria-label={[
                        'Question ' + (i + 1),
                        state,
                        marked ? 'Review' : '',
                        item.bookmarked ? 'Bookmarked' : '',
                      ].join(' ')}
                      className={state.toLowerCase()}
                      onClick={() => go(i)}
                    >
                      {i + 1}
                      {marked && <FiFlag aria-hidden="true" />}
                      {item.bookmarked && <FiBookmark aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>
              <ul className="status-key">
                <li>
                  <i className="current" />
                  Current
                </li>
                <li>
                  <i />
                  Unanswered
                </li>
                {mock && a.active ? (
                  <li>
                    <i className="answered" />
                    Answered
                  </li>
                ) : (
                  <>
                    <li>
                      <i className="correct" />
                      Correct
                    </li>
                    <li>
                      <i className="incorrect" />
                      Incorrect
                    </li>
                  </>
                )}
                <li>
                  <FiBookmark aria-hidden="true" />
                  Bookmarked
                </li>
                <li>
                  <FiFlag aria-hidden="true" />
                  For review
                </li>
              </ul>
              {a.active && (
                <button
                  className="primary"
                  disabled={busy}
                  onClick={() => {
                    if (
                      window.confirm(
                        'Finish with ' +
                          (a.questions.length - a.attempted) +
                          ' unanswered? Only saved answers count.',
                      )
                    )
                      send('finish');
                  }}
                >
                  Finish {mock ? 'test' : 'set'}
                </button>
              )}
            </article>
          </div>
        </>
      )}
    </div>
  );
}
