import { useId } from 'react';

/** A short list of exclusive choices. Real radio buttons, so arrow keys work. */
export function Segmented({ label, value, onChange, options }) {
  const name = useId();
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-semibold">{label}</legend>
      <div className="flex gap-1 rounded-lg bg-line/60 p-1">
        {options.map(([optionValue, optionLabel]) => (
          <label
            key={optionValue}
            className="flex-1 rounded-md px-3 py-1.5 text-center text-sm font-semibold text-muted has-checked:bg-white has-checked:text-ink has-checked:shadow-sm has-focus-visible:outline-2 has-focus-visible:outline-brand"
          >
            <input
              type="radio"
              name={name}
              className="sr-only"
              checked={value === optionValue}
              onChange={() => onChange(optionValue)}
            />
            {optionLabel}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
