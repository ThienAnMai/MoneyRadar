import CategoryBadge from './CategoryBadge.jsx';
import { ArrowRightIcon, CheckCircleIcon, CheckIcon, ChevronDownIcon, CloseIcon, InfoIcon } from './icons.jsx';
import { progressOf, unmetPrerequisite } from '../lib/checklists.js';
import { DeadlineChip } from './OpportunityCard.jsx';

const SOURCE_TAGS = {
  provider: { text: 'From the provider', className: 'bg-[#f4f6f0] text-[#3d4833] ring-[#4b583f]/25' },
  planning: { text: 'Planning step', className: 'bg-stone-100 text-stone-600 ring-stone-300' },
};

// One tracked opportunity in Tracking (D01): progress, the next step, a
// checklist labeled by source, gentle order warnings, and Stop tracking.
export default function PursuitCard({ pursuit, opportunity, onToggleStep, onToggleExpand, onStop, onView }) {
  const { done, total, complete, next } = progressOf(pursuit);
  const percent = total ? Math.round((done / total) * 100) : 0;
  const statusLabel = complete ? 'Planning checklist complete' : done === 0 ? 'Not started' : 'In progress';
  const panelId = `pursuit-steps-${pursuit.id}`;

  return (
    <article
      aria-labelledby={`pursuit-title-${pursuit.id}`}
      className={`bg-white rounded-2xl border shadow-sm ${complete ? 'border-[#4b583f]/40' : 'border-stone-200'}`}
    >
      <div className="p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <CategoryBadge category={pursuit.category} />
              <span
                className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full border ${complete ? 'bg-[#4b583f] text-white border-[#4b583f]' : done === 0 ? 'bg-white text-stone-600 border-stone-300' : 'bg-[#f4f6f0] text-[#3d4833] border-[#4b583f]/30'}`}
              >
                {complete && <CheckIcon className="w-3 h-3" />}
                {statusLabel}
              </span>
            </div>
            <h3 id={`pursuit-title-${pursuit.id}`} className="font-bold text-stone-900 text-lg leading-snug">
              {pursuit.title}
            </h3>
            {opportunity && (
              <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
                <span>{opportunity.provider}</span>
                <DeadlineChip deadline={opportunity.deadline} />
              </div>
            )}
          </div>
          <p className="shrink-0 text-sm font-semibold text-stone-700">
            {done} of {total} steps
          </p>
        </div>

        <div
          role="progressbar"
          aria-label={`${pursuit.title} planning progress`}
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={done}
          aria-valuetext={`${done} of ${total} steps done`}
          className="w-full bg-stone-100 h-2 rounded-full overflow-hidden"
        >
          <div className="bg-[#4b583f] h-full transition-all duration-300" style={{ width: `${percent}%` }} />
        </div>

        {complete ? (
          <div className="flex gap-3 bg-[#f4f6f0] border border-[#4b583f]/25 rounded-xl p-4 text-sm text-stone-700">
            <CheckCircleIcon className="w-5 h-5 shrink-0 text-[#4b583f]" />
            <div className="space-y-1">
              <p className="font-semibold text-stone-900">Planning checklist complete</p>
              <p>
                This records your own planning. It does not mean an application was submitted, approved, or paid. Keep an eye
                out for messages from the provider, and stop tracking whenever you no longer need this checklist.
              </p>
            </div>
          </div>
        ) : (
          next && (
            <div className="flex items-start gap-3 rounded-xl border border-stone-200 bg-stone-50 p-3.5">
              <ArrowRightIcon className="w-4 h-4 mt-0.5 shrink-0 text-[#4b583f]" />
              <p className="text-sm text-stone-700">
                <span className="font-semibold text-stone-900">Next step:</span> {next.label}
              </p>
            </div>
          )
        )}

        <button
          type="button"
          onClick={() => onToggleExpand(pursuit.id)}
          aria-expanded={pursuit.expanded}
          aria-controls={panelId}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4b583f] hover:bg-[#f4f6f0] px-2.5 py-1.5 -ml-2.5 rounded-lg"
        >
          {pursuit.expanded ? 'Hide checklist' : 'Show checklist'}
          <ChevronDownIcon className={`w-4 h-4 transition-transform ${pursuit.expanded ? 'rotate-180' : ''}`} />
        </button>

        {pursuit.expanded && (
          <div id={panelId} className="space-y-3 border-t border-stone-100 pt-4">
            <p className="flex gap-2 text-xs text-stone-500">
              <InfoIcon className="w-4 h-4 shrink-0" />
              {pursuit.note ?? 'General planning checklist. Check off steps as you finish them; you can uncheck any step.'}
            </p>
            <ol className="space-y-1">
              {pursuit.steps.map((step, index) => {
                const tag = step.source ? SOURCE_TAGS[step.source] : null;
                const before = step.checked ? unmetPrerequisite(pursuit.steps, step.id) : null;
                return (
                  <li key={step.id} className="rounded-xl hover:bg-stone-50">
                    <label className="flex items-start gap-3 p-2.5">
                      <input
                        type="checkbox"
                        checked={step.checked}
                        onChange={() => onToggleStep(pursuit, step)}
                        className="w-5 h-5 mt-0.5 shrink-0 accent-[#4b583f]"
                      />
                      <span className="flex-1 min-w-0 space-y-1">
                        <span className={`block text-sm ${step.checked ? 'line-through text-stone-500' : 'text-stone-900'}`}>
                          <span className="sr-only">Step {index + 1}{step.checked ? ', done' : ''}: </span>
                          {step.label}
                        </span>
                        {(tag || step.detail) && (
                          <span className="flex flex-wrap items-center gap-2">
                            {tag && (
                              <span className={`text-[11px] font-semibold px-1.5 py-0.5 rounded ring-1 ring-inset ${tag.className}`}>{tag.text}</span>
                            )}
                            {step.detail && <span className="text-xs text-stone-500">{step.detail}</span>}
                          </span>
                        )}
                        {before && (
                          <span className="block text-xs text-amber-900">
                            Checked before “{before.label.replace(/\.$/, '')}”. That is fine if you did things in a different order.
                          </span>
                        )}
                      </span>
                    </label>
                    {step.link && (
                      <a
                        href={step.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ml-10 mb-2 inline-flex items-center gap-1 text-xs font-semibold text-[#4b583f] underline decoration-[#4b583f]/30 underline-offset-2"
                      >
                        Open the official page<span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    )}
                  </li>
                );
              })}
            </ol>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-stone-100 px-5 sm:px-6 py-3">
        {opportunity && (
          <button
            type="button"
            onClick={() => onView(opportunity)}
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#4b583f] hover:bg-[#f4f6f0] px-2.5 py-1.5 -ml-2.5 rounded-lg mr-auto"
          >
            View details <ArrowRightIcon className="w-4 h-4" />
          </button>
        )}
        <button
          type="button"
          onClick={() => onStop(pursuit)}
          aria-label={`Stop tracking ${pursuit.title}`}
          className="ml-auto inline-flex items-center gap-1 text-sm font-medium text-stone-600 hover:text-stone-900 hover:bg-stone-100 px-2.5 py-1.5 rounded-lg"
        >
          <CloseIcon className="w-4 h-4" />
          Stop tracking
        </button>
      </div>
    </article>
  );
}
