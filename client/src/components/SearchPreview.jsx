import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiArrowUpRight, FiRotateCcw } from 'react-icons/fi';

const numbers = [3, 8, 12, 17, 24, 31, 46, 58, 72];
const targets = [46, 8, 72, 17];

function trace(target) {
  const steps = [];
  let low = 0, high = numbers.length - 1;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    steps.push({ low, high, mid });
    if (numbers[mid] === target) break;
    if (numbers[mid] < target) low = mid + 1;
    else high = mid - 1;
  }
  return steps;
}

export default function SearchPreview() {
  const [target, setTarget] = useState(targets[0]);
  const [step, setStep] = useState(0);
  const { low, high, mid } = trace(target)[step];
  const current = numbers[mid];
  const found = current === target;
  return <section id="try-it" aria-labelledby="search-heading" className="forge-wrap cf-search">
    <div>
      <p className="cf-paths__eyebrow">Try it here</p>
      <h2 id="search-heading">Binary search <em>in action.</em></h2>
      <p className="cf-search-copy">Pick a number and follow the search. Each comparison cuts the remaining choices in half.</p>
      <Link to="/striver-a2z/a2z-81">Solve it in the editor <FiArrowUpRight /></Link>
    </div>
    <div className="cf-search-board">
      <div className="cf-targets" role="group" aria-label="Pick a target">
        <span>Find</span>
        {targets.map(n => <button type="button" key={n} aria-pressed={target === n}
          onClick={() => { setTarget(n); setStep(0); }}>{n}</button>)}
      </div>
      <ol aria-label="Sorted numbers">
        {numbers.map((n,i) => <li key={n} aria-current={i === mid ? 'step' : undefined}
          className={i < low || i > high ? 'excluded' : i === mid && found ? 'found' : ''}>
          {n}<small>{i}</small>
        </li>)}
      </ol>
      <p role="status">{found ? <>Found {target} at index {mid} in {step + 1} comparisons.</>
        : <>{current} is {current < target ? 'less' : 'greater'} than {target}. Search the {current < target ? 'right' : 'left'} half.</>}</p>
      <div className="cf-search-controls">
        <span>Step {step + 1}</span>
        <button type="button" onClick={() => setStep(found ? 0 : step + 1)}>
          {found ? <>Try again <FiRotateCcw /></> : <>Next step <FiArrowRight /></>}
        </button>
      </div>
    </div>
  </section>;
}
