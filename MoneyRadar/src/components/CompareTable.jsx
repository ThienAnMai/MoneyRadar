import { useEffect, useRef, useState } from 'react';
import CategoryBadge from './CategoryBadge.jsx';
import { ArrowRightIcon, CheckIcon, ChecklistIcon, CloseIcon, InfoIcon, PlusIcon } from './icons.jsx';
import { benefitTypesOf, buildComparison, itemsWithHistoricalFigures } from '../lib/compare.js';

const TONE_TEXT = { good: 'text-[#3d4833]', warn: 'text-amber-900', conflict: 'text-rose-800' };
// Columns share the available width (min 15rem). Three fit side by side on
// desktop; on phones the table scrolls sideways inside its own region.
const COLUMN_WIDTH = 'min-w-[15rem]';
const LABEL_WIDTH = 'w-[8.5rem] min-w-[8.5rem] sm:w-[11rem] sm:min-w-[11rem]';

function ToneIcon({ tone }) {
  if (tone === 'good') return <CheckIcon className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />;
  if (tone === 'conflict') return <CloseIcon className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />;
  return <span aria-hidden="true" className="text-stone-400">•</span>;
}

function Cell({ cell }) {
  const tone = TONE_TEXT[cell.tone] ?? 'text-stone-800';
  switch (cell.kind) {
    case 'text':
      return (
        <div className="space-y-1">
          {cell.label && <p className="text-xs text-stone-500">{cell.label}</p>}
          <p className={`font-semibold ${tone}`}>{cell.text}</p>
          {cell.note && <p className="text-xs text-stone-500 leading-snug">{cell.note}</p>}
        </div>
      );
    case 'list':
      if (cell.items.length === 0) return <p className="text-stone-500">{cell.empty ?? 'None listed'}</p>;
      if (cell.ordered) {
        return (
          <ol className="list-decimal pl-4 space-y-1.5 text-stone-800">
            {cell.items.map((text) => (
              <li key={text} className="leading-snug">{text}</li>
            ))}
          </ol>
        );
      }
      return (
        <ul className="space-y-1.5">
          {cell.items.map((text) => (
            <li key={text} className={`flex gap-1.5 leading-snug ${tone}`}>
              <ToneIcon tone={cell.tone} />
              <span>{text}</span>
            </li>
          ))}
        </ul>
      );
    case 'links':
      return (
        <ul className="space-y-1.5">
          {cell.items.map((link) => (
            <li key={link.url}>
              <a
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#4b583f] underline decoration-[#4b583f]/30 underline-offset-2 hover:decoration-[#4b583f]"
              >
                {link.label}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
      );
    case 'na':
      return <p className="text-stone-500">{cell.text}</p>;
    default:
      return <p className="text-stone-500 italic">{cell.text}</p>;
  }
}

function CandidateSelect({ id, label, candidates, onPick }) {
  const saved = candidates.filter((c) => c.saved);
  const others = candidates.filter((c) => !c.saved);
  return (
    <div>
      <label htmlFor={id} className="sr-only">{label}</label>
      <select
        id={id}
        value=""
        onChange={(e) => e.target.value && onPick(e.target.value)}
        className="w-full px-2.5 py-1.5 bg-white border border-stone-300 rounded-lg text-xs text-stone-700 focus:outline-none focus:ring-2 focus:ring-[#4b583f]"
      >
        <option value="">{label}</option>
        {saved.length > 0 && (
          <optgroup label="Your saved opportunities">
            {saved.map((c) => (
              <option key={c.id} value={c.id}>{c.title}</option>
            ))}
          </optgroup>
        )}
        {others.length > 0 && (
          <optgroup label="Other opportunities (will also be saved)">
            {others.map((c) => (
              <option key={c.id} value={c.id}>{c.title}</option>
            ))}
          </optgroup>
        )}
      </select>
    </div>
  );
}

// Side-by-side comparison (C01/C02): criteria in rows, opportunities in
// columns, a sticky label column, and in-place Add / Replace / Remove.
export default function CompareTable({
  items,
  matchById,
  profileStarted,
  candidates,
  maxCompare,
  trackingById,
  onView,
  onRemove,
  onReplace,
  onAdd,
  onTrack,
}) {
  const scrollRef = useRef(null);
  const [scrollState, setScrollState] = useState({ overflow: false, atEnd: true });
  const [highlight, setHighlight] = useState(true);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return undefined;
    const update = () =>
      setScrollState({ overflow: el.scrollWidth > el.clientWidth + 1, atEnd: el.scrollLeft + el.clientWidth >= el.scrollWidth - 2 });
    const observer = new ResizeObserver(update); // also fires once on observe
    observer.observe(el);
    el.addEventListener('scroll', update, { passive: true });
    return () => {
      observer.disconnect();
      el.removeEventListener('scroll', update);
    };
  }, [items.length]);

  const rows = buildComparison(items, { matchById, profileStarted });
  const types = benefitTypesOf(items);
  const historical = itemsWithHistoricalFigures(items);
  const canAdd = items.length < maxCompare;
  const columnCount = items.length + (canAdd ? 1 : 0);

  return (
    <div className="space-y-3">
      <div className="space-y-2 text-sm">
        <p className="flex gap-2 text-stone-600">
          <InfoIcon className="w-4 h-4 mt-0.5 shrink-0 text-[#4b583f]" />
          <span>
            Fit is a preliminary check of your answers against listed requirements. It does not confirm eligibility; each
            provider makes the final decision. There is no overall winner: what matters depends on your situation.
          </span>
        </p>
        {types.length > 1 && (
          <p className="flex gap-2 text-amber-900 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
            <InfoIcon className="w-4 h-4 mt-0.5 shrink-0" />
            <span>
              These are different kinds of money ({types.join(', ')}). A loan must be repaid, a tax credit or deduction
              reduces taxes, and work-study is earned wages, so their amounts are not directly comparable.
            </span>
          </p>
        )}
        {historical.length > 0 && (
          <p className="flex gap-2 text-stone-600">
            <InfoIcon className="w-4 h-4 mt-0.5 shrink-0" />
            <span>
              Some figures come from an earlier year (
              {historical.map((i) => `${i.title.split(' (')[0]}: ${i.amount.asOf}`).join('; ')}). They are shown for
              reference, not as confirmed current amounts.
            </span>
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="flex items-center gap-2 text-sm text-stone-700">
          <input type="checkbox" checked={highlight} onChange={(e) => setHighlight(e.target.checked)} className="w-4 h-4 accent-[#4b583f]" />
          Highlight rows that differ
        </label>
        {scrollState.overflow && (
          <p className="text-xs font-medium text-stone-600" aria-hidden="true">
            Scroll sideways to see all {columnCount} columns →
          </p>
        )}
      </div>

      <div className="relative">
        <div
          ref={scrollRef}
          role="region"
          aria-label={`Comparison of ${items.length} ${items.length === 1 ? 'opportunity' : 'opportunities'}. Scrolls sideways on small screens.`}
          tabIndex={0}
          className="relative overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-sm"
        >
          <table className="w-full border-separate border-spacing-0 text-sm">
            <caption className="sr-only">Side-by-side comparison. Each column is an opportunity and each row is a criterion.</caption>
            <thead>
              <tr>
                <th
                  scope="col"
                  className={`${LABEL_WIDTH} sticky left-0 z-20 bg-stone-50 border-b border-r border-stone-200 p-3 text-left align-bottom text-xs font-semibold uppercase tracking-wide text-stone-500`}
                >
                  Compared ({items.length} of {maxCompare})
                </th>
                {items.map((item, index) => (
                  <th key={item.id} scope="col" className={`${COLUMN_WIDTH} border-b border-stone-200 p-4 text-left align-top font-normal ${index > 0 ? 'border-l' : ''}`}>
                    <div className="space-y-2">
                      <CategoryBadge category={item.category} />
                      <button type="button" onClick={() => onView(item)} className="block text-left text-base font-bold text-stone-900 leading-snug hover:underline">
                        {item.title}
                      </button>
                      <p className="text-xs text-stone-500">{item.provider}</p>
                      <div className="flex items-start gap-2 pt-1">
                        <div className="flex-1 min-w-0">
                          <CandidateSelect id={`replace-${item.id}`} label="Replace with…" candidates={candidates} onPick={(newId) => onReplace(item, newId)} />
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemove(item)}
                          aria-label={`Remove ${item.title} from comparison`}
                          title="Remove from comparison (stays saved)"
                          className="shrink-0 inline-flex items-center gap-1 text-xs font-medium text-stone-600 hover:text-stone-900 hover:bg-stone-100 border border-stone-200 px-2 py-1.5 rounded-lg"
                        >
                          <CloseIcon className="w-3.5 h-3.5" />
                          Remove
                        </button>
                      </div>
                    </div>
                  </th>
                ))}
                {canAdd && (
                  <th scope="col" className={`${COLUMN_WIDTH} border-b border-l border-stone-200 p-4 text-left align-top font-normal bg-stone-50/60`}>
                    <div className="space-y-2 rounded-xl border border-dashed border-stone-300 p-3">
                      <p className="flex items-center gap-1.5 text-sm font-semibold text-stone-800">
                        <PlusIcon className="w-4 h-4" /> Add an opportunity
                      </p>
                      <p className="text-xs text-stone-500">
                        {maxCompare - items.length} of {maxCompare} spots open.
                      </p>
                      <CandidateSelect id="compare-add" label="Choose one to add…" candidates={candidates} onPick={onAdd} />
                    </div>
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const marked = highlight && row.differs;
                return (
                  <tr key={row.id}>
                    <th
                      scope="row"
                      className={`${LABEL_WIDTH} sticky left-0 z-10 border-b border-r border-stone-200 p-3 text-left align-top text-xs font-semibold text-stone-700 ${marked ? 'bg-[#f4f6f0] shadow-[inset_3px_0_0_#4b583f]' : 'bg-stone-50'}`}
                    >
                      {row.label}
                      {marked && <span className="block mt-1 text-[11px] font-medium text-[#4b583f]">Differs</span>}
                    </th>
                    {row.cells.map((cell, index) => (
                      <td key={items[index].id} className={`${COLUMN_WIDTH} border-b border-stone-200 p-4 align-top ${index > 0 ? 'border-l' : ''} ${marked ? 'bg-[#fafbf8]' : ''}`}>
                        <Cell cell={cell} />
                      </td>
                    ))}
                    {canAdd && <td className={`${COLUMN_WIDTH} border-b border-l border-stone-200 bg-stone-50/60`} />}
                  </tr>
                );
              })}
              <tr>
                <th scope="row" className={`${LABEL_WIDTH} sticky left-0 z-10 border-r border-stone-200 p-3 text-left align-top text-xs font-semibold text-stone-700 bg-stone-50`}>
                  Next step
                </th>
                {items.map((item, index) => {
                  const tracking = trackingById[item.id];
                  return (
                    <td key={item.id} className={`${COLUMN_WIDTH} p-4 align-top ${index > 0 ? 'border-l border-stone-200' : ''}`}>
                      <div className="space-y-2">
                        {tracking ? (
                          <>
                            <p className="flex items-center gap-1.5 text-sm font-semibold text-[#3d4833]">
                              <ChecklistIcon className="w-4 h-4" />
                              {tracking.complete ? 'Checklist complete' : `Tracking · ${tracking.done} of ${tracking.total} steps done`}
                            </p>
                            <button
                              type="button"
                              onClick={() => onTrack(item)}
                              className="w-full text-sm font-semibold text-[#4b583f] border border-[#4b583f]/40 hover:bg-[#f4f6f0] py-2 rounded-lg"
                            >
                              Open in Tracking
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => onTrack(item)}
                              className="w-full inline-flex items-center justify-center gap-1.5 bg-[#4b583f] hover:bg-[#3d4833] active:bg-[#323b2a] text-white text-sm font-semibold py-2.5 rounded-lg"
                            >
                              <ChecklistIcon className="w-4 h-4" />
                              Track this opportunity
                            </button>
                            <p className="text-xs text-stone-500 leading-snug">
                              Adds a personal planning checklist. It does not apply for you or guarantee approval.
                            </p>
                          </>
                        )}
                        <button type="button" onClick={() => onView(item)} className="inline-flex items-center gap-1 text-sm font-semibold text-[#4b583f] hover:underline">
                          Full details <ArrowRightIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  );
                })}
                {canAdd && <td className={`${COLUMN_WIDTH} border-l border-stone-200 bg-stone-50/60`} />}
              </tr>
            </tbody>
          </table>
        </div>
        {scrollState.overflow && !scrollState.atEnd && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 w-10 rounded-r-2xl bg-gradient-to-l from-white to-transparent" />
        )}
      </div>
    </div>
  );
}
