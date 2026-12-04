import { applicableFields, normalizeProfile } from '../lib/profile.js';

// Profile questions shared by profile creation and My Radar editing.
// Every question starts at "Select an option"; nothing is pre-filled unless
// the user answered it before. Choosing "Select an option" again clears it.
export default function ProfileForm({ value, onChange, idPrefix }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {applicableFields(value).map((field) => {
        const id = `${idPrefix}-${field.key}`;
        const helpId = `${id}-help`;
        return (
          <div key={field.key}>
            <label htmlFor={id} className="block text-sm font-semibold text-stone-800 mb-1 md:min-h-[2.5rem] md:flex md:items-end">
              {field.label}
            </label>
            <select
              id={id}
              value={value[field.key] ?? ''}
              aria-describedby={helpId}
              onChange={(e) => onChange(normalizeProfile({ ...value, [field.key]: e.target.value || null }))}
              className={`w-full px-3 py-2 bg-white border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#4b583f] ${value[field.key] == null ? 'border-stone-300 text-stone-500' : 'border-[#4b583f]/50 text-stone-900'}`}
            >
              <option value="">Select an option</option>
              {field.options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <p id={helpId} className="text-xs text-stone-500 mt-1 leading-snug">
              {field.help}
            </p>
          </div>
        );
      })}
    </div>
  );
}
