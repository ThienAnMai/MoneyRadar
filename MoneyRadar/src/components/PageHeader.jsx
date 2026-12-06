import { HelpIcon } from './icons.jsx';

// Consistent page heading with a short purpose line and contextual help (D02/D03).
export default function PageHeader({ title, description, onHelp, children }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
      <div className="space-y-1 max-w-3xl">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-stone-900">{title}</h1>
        <p className="text-sm sm:text-base text-stone-600 leading-relaxed">{description}</p>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        {children}
        {onHelp && (
          <button
            type="button"
            onClick={onHelp}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4b583f] hover:bg-[#f4f6f0] px-2.5 py-1.5 rounded-lg"
          >
            <HelpIcon className="w-4 h-4" />
            How this page works
          </button>
        )}
      </div>
    </div>
  );
}
