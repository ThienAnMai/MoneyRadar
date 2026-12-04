import { CheckCircleIcon, CloseIcon, HelpIcon, InfoIcon } from './icons.jsx';

// Match level shown with an icon and text, never color alone.
const STATUS_STYLES = {
  'profile-match': { Icon: CheckCircleIcon, className: 'bg-[#f4f6f0] text-[#3d4833] ring-[#4b583f]/30' },
  possible: { Icon: InfoIcon, className: 'bg-amber-50 text-amber-900 ring-amber-700/25' },
  'needs-info': { Icon: HelpIcon, className: 'bg-stone-100 text-stone-700 ring-stone-400/40' },
  mismatch: { Icon: CloseIcon, className: 'bg-rose-50 text-rose-800 ring-rose-700/25' },
};

export default function MatchBadge({ match }) {
  const { Icon, className } = STATUS_STYLES[match.status];
  return (
    <span
      title={match.description}
      className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ring-1 ring-inset ${className}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" />
      {match.label}
    </span>
  );
}

const CHECK_STYLES = {
  met: { Icon: CheckCircleIcon, text: 'Matches your answer', className: 'text-[#4b583f]' },
  conflict: { Icon: CloseIcon, text: 'Conflicts with your answer', className: 'text-rose-700' },
  unknown: { Icon: HelpIcon, text: 'Not known yet', className: 'text-stone-500' },
};

// Full explanation of why an opportunity has its match level.
export function MatchExplanation({ match }) {
  return (
    <div className="space-y-3">
      <p className="text-sm text-stone-600">{match.description}</p>
      {match.checks.length > 0 && (
        <ul className="space-y-2" aria-label="Requirements checked against your profile">
          {match.checks.map((check) => {
            const { Icon, text, className } = CHECK_STYLES[check.state];
            return (
              <li key={check.label} className="flex items-start gap-2 text-sm">
                <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${className}`} />
                <span>
                  <span className="font-medium text-stone-900">{check.label}</span>
                  <span className={`block text-xs ${className}`}>
                    {text}. {check.note}
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      )}
      {match.verify.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-stone-700 uppercase tracking-wide">Confirm with the provider</p>
          <ul className="mt-1 list-disc list-inside text-sm text-stone-600 space-y-0.5">
            {match.verify.map((item) => (
              <li key={item.text}>{item.text}</li>
            ))}
          </ul>
        </div>
      )}
      {match.goalNote && <p className="text-xs font-medium text-[#4b583f]">{match.goalNote}</p>}
    </div>
  );
}
