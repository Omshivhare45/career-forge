import { babbarIds } from '../features/dsa/babbarPractice';
import { createElement, use, useMemo } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import sheet from '../../../server/shared/striver/striverA2z.json';
import contest from '../../../server/shared/striver/contest.json';
import sampleCases from '../../../server/shared/striver/striverCases.json';
import { IdeWorkspace } from './Ide';

const moduleFiles = import.meta.glob('../features/dsa/utils/statements/*.json', { import: 'default' });
const moduleRequests = new Map();

function loadModule(step) {
  if (!moduleRequests.has(step)) {
    const load = moduleFiles['../features/dsa/utils/statements/' + step + '.json'];
    moduleRequests.set(
      step,
      load().catch((error) => {
        moduleRequests.delete(step);
        throw error;
      }),
    );
  }
  return moduleRequests.get(step);
}

const textTags = new Set(
  'p br strong b em i u sub sup pre code ul ol li table thead tbody tr td th blockquote'.split(' '),
);

function renderNode(node, index) {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent;
  if (node.nodeType !== Node.ELEMENT_NODE) return null;
  const tag = node.localName;
  if (tag === 'img') {
    const src = node.getAttribute('src');
    if (!src?.startsWith('https://static.takeuforward.org/')) return null;
    return (
      <img
        key={index}
        src={src}
        alt={node.getAttribute('alt') || 'Problem illustration'}
        loading="lazy"
        className="my-2 max-w-full rounded"
      />
    );
  }
  if (tag === 'br') return <br key={index} />;
  const children = Array.from(node.childNodes, renderNode);
  return createElement(textTags.has(tag) ? tag : 'span', { key: index }, children);
}

function RichText({ html }) {
  const nodes = useMemo(() => {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    return Array.from(doc.body.childNodes, renderNode);
  }, [html]);
  return (
    <div className="space-y-2 break-words leading-relaxed [&_ul]:list-disc [&_ol]:list-decimal [&_li]:ml-5 [&_pre]:whitespace-pre-wrap">
      {nodes}
    </div>
  );
}

function Practice({ problem, questions, contestMode, babbar }) {
  const { user } = useAuth();
  const { state } = useLocation();
  const base = contestMode ? '/contest' : '/striver-a2z';
  const index = questions.findIndex((row) => row.id === problem.id);
  const sheetUrl = babbar
    ? '/love-babbar'
    : contestMode
      ? base
      : base + (state?.sheetSearch ? '?' + state.sheetSearch : '');
  const statement = use(loadModule(problem.step))[problem.id];
  const question =
    problem.id === 'a2z-29'
      ? {
          ...statement,
          description:
            'Given an integer array nums, find the contiguous subarray with the largest sum and return its sum.',
          examples: [
            '<p><strong>Input</strong> nums = [-2,1,-3,4,-1,2,1,-5,4]</p><p><strong>Output</strong> 6</p><p>The subarray [4,-1,2,1] has the largest sum of 6.</p>',
          ],
        }
      : statement;

  return (
    <IdeWorkspace
      contestId={contestMode ? contest.id : undefined}
      key={user?._id || 'guest'}
      problem={problem}
      example={question.examples[0]}
      cases={sampleCases[problem.id]}
      canSave={Boolean(user)}
      workspace={{
        sheetUrl,
        sheetName: contestMode ? 'Contest' : babbar ? 'Love Babbar' : 'Striver A2Z',
        index,
        items: questions.map((row) => ({
          url: base + '/' + row.id + (babbar ? '?sheet=babbar' : ''),
          title: row.title,
        })),
        status: !contestMode && state?.owner === user?._id ? state?.statuses?.[problem.id] : undefined,
        description: <RichText html={question.description} />,
        examples: question.examples.map((html) => <RichText html={html} />),
        constraints: <RichText html={question.constraints} />,
      }}
    />
  );
}

export default function StriverPractice({ contestMode = false }) {
  const { problemId } = useParams();
  const { search } = useLocation();
  const babbar =
    !contestMode &&
    new URLSearchParams(search).get('sheet') === 'babbar' &&
    babbarIds.includes(problemId);
  const questions = babbar
    ? babbarIds.map((id) => sheet.problems.find((p) => p.id === id)).filter(Boolean)
    : contestMode
      ? contest.problems.map((id) => sheet.problems.find((p) => p.id === id))
      : sheet.problems;
  const problem = questions.find((row) => row.id === problemId);
  if (!problem)
    return (
      <Link to={contestMode ? '/contest' : '/striver-a2z'}>
        Question unavailable. Return to questions
      </Link>
    );
  return (
    <Practice
      babbar={babbar}
      questions={questions}
      contestMode={contestMode}
      key={problem.id}
      problem={problem}
    />
  );
}
