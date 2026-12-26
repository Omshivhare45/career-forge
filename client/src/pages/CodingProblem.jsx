import { publicExamples, functionCase } from '../utils/problemFunction';
import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { FaFire } from 'react-icons/fa';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

import { Countdown } from '../components/problems/DailyChallenge';
import { IdeWorkspace } from './Ide';

function Workspace({ slug, sheet }) {
  const { state } = useLocation();
  const { user } = useAuth();
  const [problem, setProblem] = useState(null);
  const [failed, setFailed] = useState(false);
  const [daily, setDaily] = useState(null);
  const [dailyError, setDailyError] = useState(false);
  const [version, refresh] = useState(0);
  // A parent sheet can supply its ordered slug/title links without fetching a catalog.
  const index = sheet?.items.findIndex((item) => item.slug === slug) ?? -1;
  const sheetUrl =
    index >= 0 ? sheet.url : '/striver-a2z' + (state?.sheetSearch ? '?' + state.sheetSearch : '');
  useEffect(() => {
    const controller = new AbortController();
    api
      .get('/problems/' + encodeURIComponent(slug), { signal: controller.signal })
      .then(({ data }) => setProblem({ ...data.data, id: data.data._id }))
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [slug]);
  useEffect(() => {
    const controller = new AbortController();
    const options = { signal: controller.signal };
    let timer;
    Promise.all([api.get('/potd/today', options), api.get('/potd/streak', options)])
      .then(([today, streak]) => {
        if (controller.signal.aborted) return;
        setDaily({ ...today.data.data, streak: streak.data.data.currentStreak });
        setDailyError(false);
        timer = setTimeout(
          () => refresh((v) => v + 1),
          Math.max(1000, Date.parse(today.data.data.expiresAt) - Date.now()),
        );
      })
      .catch(() => {
        if (!controller.signal.aborted) setDailyError(true);
      });
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [version]);
  if (!problem)
    return (
      <p role="status" className="p-4">
        {failed ? (
          <>
            Problem unavailable. <Link to={sheetUrl}>Back to questions</Link>
          </>
        ) : (
          'Loading problem...'
        )}
      </p>
    );
  const info = dailyError ? (
    <button className="text-sm underline" onClick={() => refresh((v) => v + 1)}>
      Retry challenge status
    </button>
  ) : (
    daily?.problem?.slug === slug && (
      <div
        aria-label="Daily challenge"
        className="flex flex-wrap items-center gap-3 text-xs font-semibold"
      >
        <span>Problem of the Day</span>
        <span className="flex items-center gap-1" aria-label={'Current streak: ' + daily.streak}>
          <FaFire aria-hidden="true" className="text-orange-500" />
          {daily.streak}
        </span>
        <span className="tabular-nums">
          <Countdown expiresAt={daily.expiresAt} />
        </span>
        <span role="status">{daily.completed ? 'Solved' : 'Unsolved'}</span>
      </div>
    )
  );
  return (
    <IdeWorkspace
      canSave={Boolean(user)}
      problem={problem}
      onAccepted={() => refresh((v) => v + 1)}
      workspace={{
        sheetUrl,
        sheetName:
          index >= 0 ? sheet.name : daily?.problem?.slug === slug ? 'Daily challenge' : 'Problems',
        index: index >= 0 ? index : undefined,
        items:
          index >= 0
            ? sheet.items.map(({ slug, title }) => ({
                title,
                url: '/problems/' + encodeURIComponent(slug),
              }))
            : undefined,
        info,
        description: (
          <div className="space-y-2 whitespace-pre-wrap leading-relaxed">
            <p>{problem.description}</p>
            {!problem.contract && problem.inputFormat && (
              <p>
                <strong>Input</strong>
                {'\n'}
                {problem.inputFormat}
              </p>
            )}
            {!problem.contract && problem.outputFormat && (
              <p>
                <strong>Output</strong>
                {'\n'}
                {problem.outputFormat}
              </p>
            )}
          </div>
        ),
        examples: publicExamples(problem).map((ex) => (
          <div className="space-y-1 whitespace-pre-wrap">
            <p>
              <strong>Input</strong>
              {'\n'}
              {ex.input}
            </p>
            <p>
              <strong>Output</strong>
              {'\n'}
              {ex.output}
            </p>
            {ex.explanation && <p>{ex.explanation}</p>}
          </div>
        )),
        constraints: problem.constraints && <p className="whitespace-pre-wrap">{problem.constraints}</p>,
      }}
      cases={(problem.visibleTestCases || []).map((row) => functionCase(problem, row))}
    />
  );
}

export default function CodingProblem({ sheet }) {
  const { slug } = useParams();
  return <Workspace sheet={sheet} key={slug} slug={slug} />;
}
