import { memo, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  FiArrowLeft,
  FiBookmark,
  FiCheckCircle,
  FiChevronLeft,
  FiChevronRight,
  FiChevronDown,
  FiChevronUp,
  FiCode,
  FiFileText,
  FiGrid,
  FiLayout,
  FiList,
  FiMaximize,
  FiMinimize,
  FiMoon,
  FiRefreshCcw,
  FiSun,
  FiTerminal,
} from 'react-icons/fi';
import { defaults, dock, edges, geometry, layoutKey, panels } from '../features/dsa/workspaceLayout';
import './practiceWorkspace.css';

function Icon({ label, children, ...props }) {
  return (
    <button title={label} aria-label={label} {...props}>
      {children}
    </button>
  );
}

const Navigation = memo(function Navigation({ sheetUrl, sheetName, items, index }) {
  const navigate = useNavigate();
  const { state } = useLocation();
  const go = (i) => navigate(items[i].url, { state });
  return (
    <nav aria-label="Question navigation">
      <Link title="Back to sheet" aria-label="Back to sheet" to={sheetUrl}>
        <FiArrowLeft />
      </Link>
      <strong>{sheetName}</strong>
      {items?.length > 0 && (
        <>
          <label title="Problem list">
            <FiList />
            <select aria-label="Problem list" value={index} onChange={(e) => go(Number(e.target.value))}>
              {items.map((p, i) => (
                <option key={p.url} value={i}>
                  {i + 1}. {p.title}
                </option>
              ))}
            </select>
          </label>
          <Icon label="Previous question" disabled={!index} onClick={() => go(index - 1)}>
            <FiChevronLeft />
          </Icon>
          <span>
            {index + 1}/{items.length}
          </span>
          <Icon
            label="Next question"
            disabled={index === items.length - 1}
            onClick={() => go(index + 1)}
          >
            <FiChevronRight />
          </Icon>
        </>
      )}
    </nav>
  );
});

function Statement({ problem, context, account, submissions }) {
  const key = 'cf.bookmark.' + account + '.' + problem.id;
  const [marked, mark] = useState(() => localStorage.getItem(key) === '1');
  const { description, examples, constraints, index, info, status } = context;
  const solved =
    submissions.some((s) => s.verdict === 'AC') || (status || problem.userStatus) === 'solved';
  const number = problem.number ?? (index != null ? index + 1 : null);
  return (
    <article>
      {info}
      <div className="pw-title">
        <h1>
          {number && number + '. '}
          {problem.title}
        </h1>
        <Icon
          label={marked ? 'Remove bookmark' : 'Bookmark on this device'}
          aria-pressed={marked}
          onClick={() => {
            localStorage.setItem(key, marked ? '0' : '1');
            mark(!marked);
          }}
        >
          <FiBookmark fill={marked ? 'currentColor' : 'none'} />
        </Icon>
      </div>
      <div className="pw-tags">
        <b data-level={problem.difficulty?.toLowerCase()}>{problem.difficulty}</b>
        {solved ? (
          <b data-level="easy">
            <FiCheckCircle /> Solved
          </b>
        ) : (
          <span>{status || problem.userStatus || 'Open'}</span>
        )}
        {[...new Set([problem.topic, ...(problem.tags || [])].filter(Boolean))].map((t) => (
          <span key={t}>{t}</span>
        ))}
      </div>
      {description}
      {examples.map((example, i) => (
        <section key={i}>
          <h2>Example {i + 1}</h2>
          <div className="pw-example">{example}</div>
        </section>
      ))}
      {constraints && (
        <section>
          <h2>Constraints</h2>
          {constraints}
        </section>
      )}
      {problem.statement && (
        <a
          href={problem.statement}
          target="_blank"
          rel="noreferrer"
          className="mt-6 inline-block text-xs underline"
        >
          Source · takeUforward
        </a>
      )}
    </article>
  );
}

const position = ({ x, y, w, h }) => ({ left: x + '%', top: y + '%', width: w + '%', height: h + '%' });
const names = { description: 'Description', code: 'Code', console: 'Test Result' };
function Board({ layout, change, max, maximize, mobile, headers, children }) {
  const board = useRef(null);
  const drag = useRef(null);
  const [preview, setPreview] = useState(null);
  const { boxes, handles } = geometry(preview || layout, max);
  function resize(e) {
    const grab = drag.current;
    if (!grab) return;
    const { axis, key, rect } = grab;
    const bounds = board.current.getBoundingClientRect();
    const point =
      axis === 'x' ? (e.clientX - bounds.left) / bounds.width : (e.clientY - bounds.top) / bounds.height;
    const ratio = ((point * 100 - rect[axis]) * 100) / rect[axis === 'x' ? 'w' : 'h'];
    setPreview({ ...layout, [key]: Math.min(75, Math.max(25, ratio)) });
  }
  function finish() {
    drag.current = null;
    if (preview) change(preview);
    setPreview(null);
  }
  function hover(e) {
    if (!e.dataTransfer.types.includes('application/x-cf-panel')) return;
    e.preventDefault();
    const el = e.currentTarget,
      r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width,
      y = (e.clientY - r.top) / r.height;
    const distances = [x, 1 - x, y, 1 - y];
    el.dataset.drop = edges[distances.indexOf(Math.min(...distances))];
  }
  return (
    <div
      className="pw-board"
      ref={board}
      onDragEnd={() =>
        board.current.querySelectorAll('[data-drop]').forEach((el) => delete el.dataset.drop)
      }
    >
      {panels.map((id) => (
        <section
          key={id}
          aria-label={names[id]}
          className="pw-panel"
          data-mobile={mobile === id}
          style={boxes[id] ? position(boxes[id]) : { display: 'none' }}
          onDragOver={hover}
          onDragLeave={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) delete e.currentTarget.dataset.drop;
          }}
          onDrop={(e) => {
            const source = e.dataTransfer.getData('application/x-cf-panel');
            const edge = e.currentTarget.dataset.drop;
            delete e.currentTarget.dataset.drop;
            if (panels.includes(source) && edges.includes(edge)) {
              e.preventDefault();
              change(dock(layout, source, id, edge));
            }
          }}
        >
          <header
            draggable={!max}
            title="Drag to dock at a panel edge"
            onDragStart={(e) => e.dataTransfer.setData('application/x-cf-panel', id)}
          >
            <FiGrid className="pw-grab" />
            <div>{headers[id]}</div>
            {id === 'console' && !max && (
              <Icon
                className="pw-desktop"
                label="Collapse console"
                onClick={() => change({ ...layout, collapsed: true })}
              >
                <FiChevronDown />
              </Icon>
            )}
            <Icon
              className="pw-desktop"
              label={(max ? 'Restore ' : 'Maximize ') + id}
              onClick={() => maximize(max ? null : id)}
            >
              {max ? <FiMinimize /> : <FiMaximize />}
            </Icon>
          </header>
          <div className="pw-content">{children[id]}</div>
        </section>
      ))}
      {handles.map((h) => (
        <div
          key={h.key}
          role="separator"
          tabIndex={0}
          aria-label={'Resize ' + h.key + ' split'}
          aria-orientation={h.axis === 'x' ? 'vertical' : 'horizontal'}
          aria-valuenow={Math.round((preview || layout)[h.key])}
          aria-valuemin={25}
          aria-valuemax={75}
          className={'pw-resize ' + h.axis}
          style={position(h.box)}
          onKeyDown={(e) => {
            const keys = h.axis === 'x' ? ['ArrowLeft', 'ArrowRight'] : ['ArrowUp', 'ArrowDown'];
            if (!keys.includes(e.key)) return;
            e.preventDefault();
            change({
              ...layout,
              [h.key]: Math.min(75, Math.max(25, layout[h.key] + (e.key === keys[0] ? -3 : 3))),
            });
          }}
          onPointerDown={(e) => {
            drag.current = h;
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={resize}
          onLostPointerCapture={finish}
        />
      ))}
    </div>
  );
}

export default function PracticeWorkspace({
  problem,
  context,
  account,
  actions,
  editor,
  consoleBody,
  consoleTabs,
  showResult,
  submissions,
  view,
  setView,
  theme,
  toggleTheme,
}) {
  const [history, showHistory] = useState(false);
  const [settings, showSettings] = useState(false);
  const { layout, max, mobile } = view;
  function change(layout) {
    setView((v) => ({ ...v, layout, max: null }));
  }
  useEffect(() => {
    try {
      localStorage.setItem(layoutKey, JSON.stringify(layout));
    } catch {
      /* storage unavailable */
    }
  }, [layout]);
  useEffect(() => {
    function escape(e) {
      if (e.key === 'Escape') {
        showSettings(false);
        setView((v) => ({ ...v, max: null }));
      }
    }
    window.addEventListener('keydown', escape);
    return () => window.removeEventListener('keydown', escape);
  }, [setView]);
  return (
    <div className="pw">
      <header className="pw-bar">
        <Navigation {...context} />
        <div className="pw-actions">{actions}</div>
        <div className="pw-tools">
          <Icon
            className="pw-desktop"
            label="Layout settings"
            aria-expanded={settings}
            onClick={() => showSettings(!settings)}
          >
            <FiLayout />
          </Icon>
          <Icon
            className="pw-desktop"
            label="Reset layout"
            onClick={() => {
              change(defaults);
              showSettings(false);
            }}
          >
            <FiRefreshCcw />
          </Icon>
          <Icon label="Toggle theme" onClick={toggleTheme}>
            {theme === 'light' ? <FiMoon /> : <FiSun />}
          </Icon>
        </div>
        {settings && (
          <div className="pw-settings pw-desktop">
            <strong>Dock panel</strong>
            {panels.map((id) => (
              <label key={id}>
                {names[id]}
                <select
                  aria-label={'Dock ' + id}
                  value=""
                  onChange={(e) => {
                    const [target, edge] = e.target.value.split(':');
                    change(dock(layout, id, target, edge));
                    showSettings(false);
                  }}
                >
                  <option value="" disabled>
                    Choose position
                  </option>
                  {panels
                    .filter((p) => p !== id)
                    .flatMap((p) =>
                      edges.map((edge) => (
                        <option key={p + edge} value={p + ':' + edge}>
                          {edge} of {names[p]}
                        </option>
                      )),
                    )}
                </select>
              </label>
            ))}
          </div>
        )}
      </header>
      <div className="pw-mobile">
        {panels.map((id) => (
          <button
            key={id}
            aria-pressed={mobile === id}
            onClick={() => {
              if (id === 'console') showResult();
              setView((v) => ({ ...v, mobile: id }));
            }}
          >
            {names[id]}
          </button>
        ))}
      </div>
      <Board
        layout={layout}
        change={change}
        max={max}
        maximize={(max) => setView((v) => ({ ...v, max }))}
        mobile={mobile}
        headers={{
          description: (
            <>
              <button aria-pressed={!history} onClick={() => showHistory(false)}>
                <FiFileText />
                Description
              </button>
              <button aria-pressed={history} onClick={() => showHistory(true)}>
                Submissions
              </button>
            </>
          ),
          code: (
            <>
              <FiCode />
              {editor.tools}
            </>
          ),
          console: (
            <>
              <FiTerminal />
              {consoleTabs}
            </>
          ),
        }}
      >
        {{
          description: history ? (
            <article>
              <h2>Recent submissions on this device</h2>
              {!submissions.length && <p>No submissions recorded here yet.</p>}
              {submissions.map((row, i) => (
                <p className="pw-record" key={i}>
                  <strong>{row.label}</strong> {row.language} · {new Date(row.time).toLocaleString()}
                </p>
              ))}
            </article>
          ) : (
            <Statement {...{ problem, context, account, submissions }} />
          ),
          code: editor.body,
          console: consoleBody,
        }}
      </Board>
      {layout.collapsed && !max && (
        <button className="pw-desktop" onClick={() => change({ ...layout, collapsed: false })}>
          <FiChevronUp />
          Expand console
        </button>
      )}
    </div>
  );
}
