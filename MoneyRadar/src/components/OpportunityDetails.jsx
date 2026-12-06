import CategoryBadge from './CategoryBadge.jsx';
import MatchBadge, { MatchExplanation } from './MatchBadge.jsx';
import { DeadlineChip } from './OpportunityCard.jsx';
import { ArrowRightIcon, CheckIcon, ChecklistIcon, CloseIcon, CompareIcon, InfoIcon, PlusIcon } from './icons.jsx';
import { amountLabel, formatAmount, formatDate } from '../lib/format.js';

function Section({ title, children }) {
  return (
    <section className="space-y-2">
      <h3 className="font-bold text-stone-900 text-base">{title}</h3>
      {children}
    </section>
  );
}

// Full opportunity details (B01/B02): verified facts, official links, and how
// the opportunity fits the user's answers. Rendered inside the app's dialog.
export default function OpportunityDetails({
  item,
  match,
  profileStarted,
  isSaved,
  isCompared,
  isTracked,
  closeRef,
  backLabel,
  onClose,
  onToggleSave,
  onToggleCompare,
  onTrack,
  onAnswerQuestions,
}) {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start gap-4">
        <div className="space-y-2 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <CategoryBadge category={item.category} />
            <span className="text-xs font-semibold text-stone-600 uppercase tracking-wide">{item.benefitType}</span>
          </div>
          <h2 id="opportunity-modal-title" className="text-2xl font-extrabold text-stone-900 leading-tight">
            {item.title}
          </h2>
          <p className="text-sm text-stone-600">{item.provider}</p>
        </div>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close details"
          title="Close (Esc)"
          className="shrink-0 w-9 h-9 rounded-full bg-stone-100 hover:bg-stone-200 active:bg-stone-300 flex items-center justify-center text-stone-700 transition"
        >
          <CloseIcon className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4 border-y border-stone-100 text-sm">
        <div>
          <span className="text-xs text-stone-500 block font-medium">{amountLabel(item.benefitType)}</span>
          <span className="text-lg font-bold text-stone-900">{formatAmount(item.amount)}</span>
          {item.amount.note && <p className="text-xs text-stone-500 mt-1">{item.amount.note}</p>}
        </div>
        <div>
          <span className="text-xs text-stone-500 block font-medium">Deadline</span>
          <span className="inline-block mt-1">
            <DeadlineChip deadline={item.deadline} />
          </span>
          {item.deadline.note && <p className="text-xs text-stone-500 mt-1">{item.deadline.note}</p>}
        </div>
      </div>

      <Section title="About">
        <p className="text-sm text-stone-700 leading-relaxed">{item.description}</p>
      </Section>

      <Section title="Eligibility requirements">
        <ul className="list-disc pl-5 text-sm text-stone-700 space-y-1">
          {item.requirements.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
      </Section>

      <section className="space-y-2 bg-stone-50 border border-stone-200 rounded-2xl p-4" aria-labelledby="fit-heading">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 id="fit-heading" className="font-bold text-stone-900 text-base">How this fits your profile</h3>
          {profileStarted && <MatchBadge match={match} />}
        </div>
        {profileStarted ? (
          <MatchExplanation match={match} />
        ) : (
          <p className="text-sm text-stone-600">
            Answer a few profile questions to see which requirements your answers meet.{' '}
            <button type="button" onClick={onAnswerQuestions} className="font-semibold text-[#4b583f] hover:underline">
              Answer questions
            </button>
          </p>
        )}
      </section>

      {item.costs && (
        <Section title="Fees and terms">
          <p className="text-sm text-stone-700">{item.costs}</p>
        </Section>
      )}

      <Section title="How to apply">
        <ol className="list-decimal pl-5 text-sm text-stone-700 space-y-1">
          {item.howToApply.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </Section>

      <Section title="Official sources">
        <ul className="space-y-1.5">
          {item.links.map((link) => (
            <li key={link.url}>
              <a
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-sm font-semibold text-[#4b583f] underline decoration-[#4b583f]/30 underline-offset-2 hover:decoration-[#4b583f]"
              >
                {link.label}
                <ArrowRightIcon className="w-3.5 h-3.5 -rotate-45" />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
        <p className="flex gap-2 text-xs text-stone-500">
          <InfoIcon className="w-4 h-4 shrink-0" />
          <span>
            Checked against these sources on {formatDate(item.verification.checkedOn)}.{' '}
            {item.verification.notes && <>Note: {item.verification.notes} </>}
            Always confirm current details with the provider before applying.
          </span>
        </p>
      </Section>

      <div className="space-y-2 pt-2">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onToggleSave(item)}
            aria-pressed={isSaved}
            className={`w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl font-semibold transition ${isSaved ? 'bg-[#f4f6f0] text-[#4b583f] border border-[#4b583f]/40 hover:bg-[#e9eee2]' : 'bg-[#4b583f] hover:bg-[#3d4833] text-white shadow-md'}`}
          >
            {isSaved ? <CheckIcon className="w-4 h-4" /> : <PlusIcon className="w-4 h-4" />}
            {isSaved ? 'Saved (select to remove)' : 'Save'}
          </button>
          <button
            type="button"
            onClick={() => onToggleCompare(item)}
            aria-pressed={isCompared}
            className={`w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl font-semibold border transition ${isCompared ? 'bg-[#f4f6f0] text-[#4b583f] border-[#4b583f]/40 hover:bg-[#e9eee2]' : 'border-stone-300 text-stone-800 hover:bg-stone-100'}`}
          >
            {isCompared ? <CheckIcon className="w-4 h-4" /> : <CompareIcon className="w-4 h-4" />}
            {isCompared ? 'Selected for comparison' : 'Select for comparison'}
          </button>
        </div>
        <button
          type="button"
          onClick={() => onTrack(item)}
          className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold text-[#4b583f] border border-[#4b583f]/30 hover:bg-[#f4f6f0]"
        >
          <ChecklistIcon className="w-4 h-4" />
          {isTracked ? 'Open in Tracking' : 'Track this opportunity'}
        </button>
        <p className="text-xs text-stone-500 text-center">
          Tracking creates a planning checklist in Money Radar. It does not submit an application.
        </p>
        <button type="button" onClick={onClose} className="w-full text-sm font-medium text-stone-600 hover:text-stone-900 hover:bg-stone-100 py-2.5 rounded-xl">
          {backLabel}
        </button>
      </div>
    </div>
  );
}
