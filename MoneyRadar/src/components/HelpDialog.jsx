import { useRef, useState } from 'react';
import { CloseIcon } from './icons.jsx';
import { CATEGORIES } from '../data/opportunities.js';
import { MATCH_STATUS } from '../recommendations.js';
import { useModalFocus } from '../lib/useModalFocus.js';

const TOPICS = [
  {
    id: 'explore',
    label: 'Explore',
    title: 'Explore: find opportunities',
    steps: [
      'Search by name, provider or keyword, or pick a category.',
      'Sort by best match, soonest deadline, award amount (grants and scholarships only) or name.',
      'Select “Save” to keep an opportunity. You stay on the page, and you can undo.',
      'Select “Compare” to add it to Compare & Plan (up to 3 at a time).',
      'Open “View details” for requirements, fees, how to apply and official links.',
    ],
  },
  {
    id: 'radar',
    label: 'My Radar',
    title: 'My Radar: personalized matches',
    steps: [
      'Answer any of the optional profile questions. Skipped questions are never guessed.',
      'Money Radar compares your answers with each opportunity’s listed requirements.',
      'Each result says why it appears and what still needs confirming.',
      'Change an answer any time; matches update when you save.',
    ],
    extra: 'match',
  },
  {
    id: 'compare',
    label: 'Compare & Plan',
    title: 'Compare & Plan: decide side by side',
    steps: [
      'Select up to 3 opportunities. Each becomes a column; criteria line up in rows.',
      'Rows marked “Differs” show where the options differ on key points.',
      'Use “Replace with…” to swap one column, or “Remove” (it stays saved).',
      'When you have chosen, select “Track this opportunity” to get a planning checklist.',
    ],
  },
  {
    id: 'tracking',
    label: 'Tracking',
    title: 'Tracking: plan your next steps',
    steps: [
      'Each tracked opportunity has its own checklist. “From the provider” steps come from the official instructions; “Planning step” items are general guidance.',
      'Check steps off as you finish them. You can uncheck any step, and doing steps in a different order is allowed.',
      '“Planning checklist complete” means your planning is done. It does not mean you applied, were approved, or received money.',
      '“Stop tracking” removes the checklist (you can undo). Your saved items are not affected.',
    ],
  },
  { id: 'terms', label: 'Terms', title: 'Financial terms' },
];

const TERMS = [
  ['Grant', 'Money for school that usually does not have to be repaid.'],
  ['Scholarship', 'An award, often based on merit, need or field of study, that does not have to be repaid.'],
  ['Loan', 'Money you borrow and must repay, sometimes with interest.'],
  ['Work-study', 'A part-time job for students; you earn wages for hours worked.'],
  ['Tax credit', 'Reduces the tax you owe, dollar for dollar. Some credits can be refunded.'],
  ['Tax deduction', 'Reduces your taxable income, which lowers your tax by less than the deduction amount.'],
  ['Tuition waiver', 'A school reduces or removes some tuition charges.'],
  ['FAFSA', 'Free Application for Federal Student Aid. Used for federal grants, work-study and loans, and by many states and schools.'],
  ['TASFA', 'Texas Application for State Financial Aid, for Texas students who cannot file the FAFSA.'],
  ['SAI', 'Student Aid Index: a number calculated from your FAFSA that schools use to decide need-based aid.'],
  ['MAGI', 'Modified adjusted gross income: the income figure the IRS uses for many credit and deduction limits.'],
];

export default function HelpDialog({ initialTopic, onClose }) {
  const [topicId, setTopicId] = useState(initialTopic ?? 'explore');
  const containerRef = useRef(null);
  useModalFocus(true, containerRef, onClose);
  const topic = TOPICS.find((t) => t.id === topicId) ?? TOPICS[0];

  return (
    <div
      className="fixed inset-0 bg-black/50 z-[55] flex items-end sm:items-center justify-center sm:p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={containerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="help-title"
        className="bg-white w-full sm:max-w-xl max-h-[85vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl shadow-2xl border border-stone-200 p-5 sm:p-6 space-y-4"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#4b583f]">How Money Radar works</p>
            <h2 id="help-title" className="text-xl font-bold text-stone-900 mt-0.5">{topic.title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close help"
            className="shrink-0 w-9 h-9 rounded-full bg-stone-100 hover:bg-stone-200 flex items-center justify-center text-stone-700"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>

        <div role="group" aria-label="Help topics" className="-mx-1 px-1 flex gap-1.5 overflow-x-auto pb-1">
          {TOPICS.map((t) => (
            <button
              key={t.id}
              type="button"
              data-autofocus={t.id === topicId ? true : undefined}
              aria-pressed={t.id === topicId}
              onClick={() => setTopicId(t.id)}
              className={`shrink-0 whitespace-nowrap px-3 py-1.5 rounded-full text-sm font-medium border ${t.id === topicId ? 'bg-[#4b583f] border-[#4b583f] text-white' : 'bg-white border-stone-300 text-stone-700 hover:bg-stone-100'}`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {topic.steps && (
          <ol className="space-y-2.5">
            {topic.steps.map((step, i) => (
              <li key={step} className="flex gap-3 text-sm text-stone-700">
                <span aria-hidden="true" className="w-6 h-6 shrink-0 rounded-full bg-[#f4f6f0] text-[#3d4833] text-xs font-bold flex items-center justify-center">
                  {i + 1}
                </span>
                <span className="pt-0.5">{step}</span>
              </li>
            ))}
          </ol>
        )}

        {topic.extra === 'match' && (
          <dl className="space-y-2 border-t border-stone-100 pt-3 text-sm">
            {Object.values(MATCH_STATUS).map((m) => (
              <div key={m.label}>
                <dt className="font-semibold text-stone-900">{m.label}</dt>
                <dd className="text-stone-600">{m.description}</dd>
              </div>
            ))}
          </dl>
        )}

        {topic.id === 'terms' && (
          <div className="space-y-4">
            <div className="space-y-2 text-sm">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-stone-500">Categories</h3>
              <dl className="space-y-2">
                {CATEGORIES.map((c) => (
                  <div key={c.id}>
                    <dt className="font-semibold text-stone-900">{c.label}</dt>
                    <dd className="text-stone-600">{c.description}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="space-y-2 text-sm border-t border-stone-100 pt-3">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-stone-500">Words you will see</h3>
              <dl className="space-y-2">
                {TERMS.map(([term, definition]) => (
                  <div key={term}>
                    <dt className="font-semibold text-stone-900">{term}</dt>
                    <dd className="text-stone-600">{definition}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        )}

        <p className="text-xs text-stone-500 border-t border-stone-100 pt-3">
          Matches are preliminary and based only on the answers you give. Always confirm details with the provider before
          applying. Demo profiles are stored only in this browser.
        </p>
      </div>
    </div>
  );
}
