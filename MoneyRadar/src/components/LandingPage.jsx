import MatchBadge from './MatchBadge.jsx';
import CategoryBadge from './CategoryBadge.jsx';
import { CheckCircleIcon, ChecklistIcon, CompareIcon, ExploreIcon, HelpIcon, InfoIcon, RadarIcon } from './icons.jsx';
import { CATEGORIES, OPPORTUNITIES, findOpportunity } from '../data/opportunities.js';
import { emptyProfile } from '../lib/profile.js';
import { amountLabel, deadlineInfo, formatAmount, formatDate } from '../lib/format.js';
import { evaluateOpportunity } from '../recommendations.js';

const STEPS = [
  { Icon: ExploreIcon, title: 'Discover', text: 'Browse scholarships, grants, work-study, tax benefits and loans, each linked to its official source.' },
  { Icon: RadarIcon, title: 'See your fit', text: 'Answer only the questions you want. See which requirements your answers meet, and what to confirm.' },
  { Icon: CompareIcon, title: 'Compare', text: 'Line up to three options side by side: amounts, deadlines, requirements and repayment.' },
  { Icon: ChecklistIcon, title: 'Plan', text: 'Track your choice with a step-by-step planning checklist based on the provider’s instructions.' },
];

// Example shown on the landing page: a real catalog entry evaluated by the real
// matching rules against clearly labeled example answers.
const EXAMPLE_ANSWERS = { ...emptyProfile(), enrollment: 'undergraduate', income: 'under-30k' };

export default function LandingPage({ onCreate, onOpenProfiles, onGuest }) {
  const preview = findOpportunity('federal-pell-grant');
  const match = evaluateOpportunity(EXAMPLE_ANSWERS, preview);
  const counts = CATEGORIES.map((c) => ({ ...c, count: OPPORTUNITIES.filter((o) => o.category === c.id).length }));

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 flex flex-col font-sans">
      <header className="bg-white border-b border-stone-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img src="/MoneyRadarLogo.png" alt="" className="w-8 h-8 object-contain" />
            <span className="text-lg font-bold tracking-tight">Money Radar</span>
          </div>
          <button onClick={onOpenProfiles} className="text-sm font-semibold text-[#3d4833] hover:bg-[#f4f6f0] px-3 py-2 rounded-lg">
            Open my profile
          </button>
        </div>
      </header>

      <main className="flex-1">
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 lg:py-16 grid lg:grid-cols-[1.1fr_1fr] gap-10 lg:gap-14 items-center">
          <div className="space-y-6">
            <p className="text-sm font-semibold text-[#4b583f]">For students and young adults</p>
            <h1 className="text-4xl sm:text-5xl font-extrabold leading-[1.1] tracking-tight text-stone-900">
              Find the money for school and work that’s easy to miss.
            </h1>
            <p className="text-lg text-stone-600 leading-relaxed">
              Money Radar brings together overlooked scholarships, grants, work programs, tax benefits and loans, shows how
              each one fits your situation, lets you compare options side by side, and turns your choice into a plan.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={onCreate}
                className="bg-[#4b583f] hover:bg-[#3d4833] text-white font-semibold py-3 px-6 rounded-xl shadow-sm transition"
              >
                Create a demo profile
              </button>
              <button
                onClick={onGuest}
                className="bg-white border border-stone-300 hover:bg-stone-100 text-stone-800 font-semibold py-3 px-6 rounded-xl transition"
              >
                Browse as a guest
              </button>
            </div>
            <p className="flex gap-2 text-sm text-stone-500">
              <InfoIcon className="w-4 h-4 mt-0.5 shrink-0" />
              No email or password. Demo profiles are saved only in this browser.
            </p>
          </div>

          {/* Product preview built from real data and the real matching rules */}
          <figure className="space-y-2">
            <div className="bg-white rounded-2xl border border-stone-200 shadow-lg p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <CategoryBadge category={preview.category} />
                <span className="text-xs font-medium text-stone-600">{preview.benefitType}</span>
              </div>
              <div>
                <p className="text-xl font-bold text-stone-900">{preview.title}</p>
                <p className="text-sm text-stone-500">{preview.provider}</p>
              </div>
              <dl className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <dt className="text-xs text-stone-500">{amountLabel(preview.benefitType)}</dt>
                  <dd className="font-semibold">{formatAmount(preview.amount)}</dd>
                </div>
                <div>
                  <dt className="text-xs text-stone-500">Deadline</dt>
                  <dd className="font-semibold">{deadlineInfo(preview.deadline).label}</dd>
                </div>
              </dl>
              <div className="rounded-xl bg-stone-50 border border-stone-200 p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-stone-900">How it fits</p>
                  <MatchBadge match={match} />
                </div>
                <ul className="space-y-1 text-sm">
                  {match.checks.map((c) => (
                    <li key={c.label} className="flex gap-1.5 text-[#3d4833]">
                      <CheckCircleIcon className="w-4 h-4 mt-0.5 shrink-0" /> {c.label}
                    </li>
                  ))}
                  {match.verify.map((v) => (
                    <li key={v.text} className="flex gap-1.5 text-stone-600">
                      <HelpIcon className="w-4 h-4 mt-0.5 shrink-0" /> Confirm: {v.text}
                    </li>
                  ))}
                </ul>
              </div>
              <p className="text-xs text-stone-500">Checked against official sources on {formatDate(preview.verification.checkedOn)}.</p>
            </div>
            <figcaption className="text-xs text-stone-500 text-center">
              Example using sample answers (undergraduate, household income under $30,000).
            </figcaption>
          </figure>
        </section>

        <section aria-labelledby="how-heading" className="border-t border-stone-200 bg-white">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-8">
            <h2 id="how-heading" className="text-2xl font-bold text-stone-900">How it works</h2>
            <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {STEPS.map(({ Icon, title, text }, i) => (
                <li key={title} className="rounded-2xl border border-stone-200 p-5 space-y-2">
                  <span className="flex items-center gap-2 text-sm font-semibold text-[#3d4833]">
                    <span className="w-7 h-7 rounded-full bg-[#f4f6f0] flex items-center justify-center text-xs">{i + 1}</span>
                    <Icon className="w-4 h-4" />
                    {title}
                  </span>
                  <p className="text-sm text-stone-600 leading-relaxed">{text}</p>
                </li>
              ))}
            </ol>
            <div className="flex flex-wrap gap-2 text-sm text-stone-600">
              <span className="font-medium text-stone-800">In the catalog now:</span>
              {counts.map((c) => (
                <span key={c.id} className="px-2.5 py-1 rounded-full bg-stone-100">
                  {c.label} ({c.count})
                </span>
              ))}
            </div>
            <p className="text-xs text-stone-500 max-w-3xl">
              Money Radar is a student course project prototype. Matches are preliminary and never confirm eligibility;
              always confirm current details with the provider before applying.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
