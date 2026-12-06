import CategoryBadge from './CategoryBadge.jsx';
import MatchBadge from './MatchBadge.jsx';
import { ArrowRightIcon, CheckIcon, ChecklistIcon, CompareIcon, PlusIcon } from './icons.jsx';
import { amountLabel, deadlineInfo, formatAmount } from '../lib/format.js';

const DEADLINE_STYLES = {
  closed: 'bg-rose-50 text-rose-800 ring-rose-700/25',
  soon: 'bg-amber-50 text-amber-900 ring-amber-700/25',
  open: 'bg-white text-stone-700 ring-stone-300',
  ongoing: 'bg-white text-stone-700 ring-stone-300',
};

export function DeadlineChip({ deadline }) {
  const info = deadlineInfo(deadline);
  return (
    <span className={`inline-flex items-center text-xs font-medium px-2 py-0.5 rounded-md ring-1 ring-inset ${DEADLINE_STYLES[info.status]}`}>
      {info.status === 'soon' && <span className="font-semibold mr-1">Due soon:</span>}
      {info.status === 'soon' ? info.label.replace(/^Due /, '') : info.label}
    </span>
  );
}

// One card design for Explore and My Radar (B02). Save and Compare act in
// place without leaving the page (B04).
export default function OpportunityCard({ item, match, showMatch, reasons, isSaved, isCompared, trackingLabel, onView, onToggleSave, onToggleCompare }) {
  const titleId = `card-title-${item.id}`;
  return (
    <article
      aria-labelledby={titleId}
      className="bg-white rounded-2xl border border-stone-200 shadow-sm hover:shadow-md hover:border-[#4b583f]/50 transition flex flex-col"
    >
      <div className="p-5 flex-1 flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <CategoryBadge category={item.category} />
          <span className="text-xs font-medium text-stone-600">{item.benefitType}</span>
        </div>

        <div>
          <h3 id={titleId} className="text-lg font-bold text-stone-900 leading-snug">
            {item.title}
          </h3>
          <p className="text-xs text-stone-500 mt-0.5">{item.provider}</p>
        </div>

        {showMatch && match && (
          <div>
            <MatchBadge match={match} />
          </div>
        )}

        <dl className="grid grid-cols-1 gap-1.5 text-sm">
          <div className="flex flex-wrap items-baseline gap-x-2">
            <dt className="text-xs text-stone-500">{amountLabel(item.benefitType)}</dt>
            <dd className="font-semibold text-stone-900">
              {formatAmount(item.amount)}
              {item.amount.asOf && item.amount.isCurrent === false && (
                <span className="ml-1.5 text-xs font-normal text-stone-500">({item.amount.asOf})</span>
              )}
            </dd>
          </div>
          <div className="flex flex-wrap items-center gap-x-2">
            <dt className="text-xs text-stone-500">Deadline</dt>
            <dd>
              <DeadlineChip deadline={item.deadline} />
            </dd>
          </div>
        </dl>

        <p className="text-sm text-stone-600 line-clamp-3">{item.summary}</p>
        <p className="text-xs text-stone-500">
          <span className="font-semibold text-stone-700">For:</span> {item.audience}
        </p>

        {reasons && reasons.length > 0 && (
          <p className="text-xs text-stone-600">
            <span className="font-semibold text-[#4b583f]">Why it appears:</span> {reasons.join(' · ')}
          </p>
        )}
        {(isSaved || isCompared || trackingLabel) && (
          <p className="mt-auto pt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-[#3d4833]">
            {isSaved && (
              <span className="inline-flex items-center gap-1">
                <CheckIcon className="w-3.5 h-3.5" /> Saved
              </span>
            )}
            {isCompared && (
              <span className="inline-flex items-center gap-1">
                <CompareIcon className="w-3.5 h-3.5" /> Selected for comparison
              </span>
            )}
            {trackingLabel && (
              <span className="inline-flex items-center gap-1">
                <ChecklistIcon className="w-3.5 h-3.5" /> {trackingLabel}
              </span>
            )}
          </p>
        )}
      </div>

      <div className="border-t border-stone-100 px-5 py-3 flex items-center gap-2">
        <button
          type="button"
          onClick={() => onView(item)}
          aria-label={`View details: ${item.title}`}
          className="group inline-flex items-center gap-1 text-sm font-semibold text-[#4b583f] hover:bg-[#f4f6f0] px-2 py-1.5 rounded-lg mr-auto"
        >
          View details
          <ArrowRightIcon className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
        </button>
        <button
          type="button"
          onClick={() => onToggleSave(item)}
          aria-pressed={isSaved}
          aria-label={isSaved ? `Saved: ${item.title}. Remove from saved` : `Save ${item.title}`}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium border transition ${isSaved ? 'bg-[#4b583f] border-[#4b583f] text-white hover:bg-[#3d4833]' : 'border-stone-300 text-stone-700 hover:bg-stone-100'}`}
        >
          {isSaved ? <CheckIcon className="w-4 h-4" /> : <PlusIcon className="w-4 h-4" />}
          {isSaved ? 'Saved' : 'Save'}
        </button>
        <button
          type="button"
          onClick={() => onToggleCompare(item)}
          aria-pressed={isCompared}
          aria-label={isCompared ? `Compare ${item.title}: selected for comparison, select to remove` : `Compare ${item.title}`}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium border transition ${isCompared ? 'bg-[#f4f6f0] border-[#4b583f]/50 text-[#4b583f] hover:bg-[#e9eee2]' : 'border-stone-300 text-stone-700 hover:bg-stone-100'}`}
        >
          {isCompared ? <CheckIcon className="w-4 h-4" /> : <CompareIcon className="w-4 h-4" />}
          Compare
        </button>
      </div>
    </article>
  );
}
