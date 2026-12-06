import { ArrowRightIcon, ChecklistIcon, CloseIcon, CompareIcon, ExploreIcon, HelpIcon, RadarIcon } from './icons.jsx';

const GUIDE_STEPS = [
  { tab: 'explore', Icon: ExploreIcon, title: 'Explore' },
  { tab: 'radar', Icon: RadarIcon, title: 'My Radar' },
  { tab: 'compare', Icon: CompareIcon, title: 'Compare & Plan' },
  { tab: 'tracking', Icon: ChecklistIcon, title: 'Tracking' },
];

// Compact first-run introduction (DP6 D02). Shown once until dismissed; the
// full walkthrough lives in Help ("How it works"), which stays available.
export default function WelcomeGuide({ activeTab, onNavigate, onDismiss, onOpenHelp }) {
  return (
    <section
      aria-labelledby="welcome-guide-title"
      className="flex flex-wrap items-center gap-x-3 gap-y-2 bg-white border border-[#4b583f]/25 rounded-2xl px-4 py-2.5"
    >
      <h2 id="welcome-guide-title" className="text-sm font-semibold text-stone-900 shrink-0">
        New here?<span className="hidden md:inline"> Four steps:</span>
      </h2>
      {/* On phones the bottom navigation already shows the four sections, so only the help link is shown. */}
      <ol className="hidden md:flex flex-wrap items-center gap-x-1 gap-y-1 text-sm flex-1">
        {GUIDE_STEPS.map(({ tab, Icon, title }, index) => {
          const isCurrent = activeTab === tab;
          return (
            <li key={tab} className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onNavigate(tab)}
                aria-current={isCurrent ? 'step' : undefined}
                className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-lg font-medium ${isCurrent ? 'bg-[#f4f6f0] text-[#3d4833]' : 'text-stone-700 hover:bg-stone-100'}`}
              >
                <span aria-hidden="true" className="text-xs text-stone-600">{index + 1}.</span>
                <Icon className="w-4 h-4" />
                {title}
              </button>
              {index < GUIDE_STEPS.length - 1 && <ArrowRightIcon className="w-3.5 h-3.5 text-stone-400" aria-hidden="true" />}
            </li>
          );
        })}
      </ol>
      <div className="flex items-center gap-2 shrink-0 ml-auto">
        <button
          type="button"
          onClick={onOpenHelp}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4b583f] hover:bg-[#f4f6f0] px-2.5 py-1.5 rounded-lg"
        >
          <HelpIcon className="w-4 h-4" />
          How it works
        </button>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss the introduction"
          className="w-8 h-8 rounded-lg flex items-center justify-center text-stone-500 hover:text-stone-800 hover:bg-stone-100"
        >
          <CloseIcon className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
}
