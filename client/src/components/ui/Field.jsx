import { useId } from 'react';

/**
 * Label, hint and error around one control. The child is a function that receives the
 * props connecting the control to its label and messages for screen readers.
 */
export function Field({ label, hint, error, required, className = '', children }) {
  const id = useId();
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">
        {label}
        {required ? <span className="text-danger" aria-hidden> *</span> : null}
      </label>
      {children({ id, 'aria-describedby': describedBy, 'aria-invalid': Boolean(error), 'aria-required': required })}
      {hint && <p id={`${id}-hint`} className="mt-1.5 text-sm text-muted">{hint}</p>}
      {error && <p id={`${id}-error`} className="mt-1.5 text-sm font-medium text-danger">{error}</p>}
    </div>
  );
}

const fieldProps = ({ label, hint, error, required, className }) => ({ label, hint, error, required, className });

export function TextField({ label, hint, error, required, className, value, onChange, ...input }) {
  return (
    <Field {...fieldProps({ label, hint, error, required, className })}>
      {(control) => (
        <input className="control" {...control} {...input} value={value ?? ''} onChange={(event) => onChange(event.target.value)} />
      )}
    </Field>
  );
}

export function TextAreaField({ label, hint, error, required, className, value, onChange, rows = 4, ...input }) {
  return (
    <Field {...fieldProps({ label, hint, error, required, className })}>
      {(control) => (
        <textarea className="control" rows={rows} {...control} {...input} value={value ?? ''} onChange={(event) => onChange(event.target.value)} />
      )}
    </Field>
  );
}

/** `options` is an array of [value, label] pairs. */
export function SelectField({ label, hint, error, required, className, value, onChange, options, placeholder, ...input }) {
  return (
    <Field {...fieldProps({ label, hint, error, required, className })}>
      {(control) => (
        <select className="control" {...control} {...input} value={value ?? ''} onChange={(event) => onChange(event.target.value)}>
          {placeholder !== undefined && <option value="">{placeholder}</option>}
          {options.map(([optionValue, optionLabel]) => (
            <option key={optionValue} value={optionValue}>{optionLabel}</option>
          ))}
        </select>
      )}
    </Field>
  );
}

/** Number input that reports a number, or null when empty. */
export function NumberField({ onChange, value, ...props }) {
  return (
    <TextField
      type="number"
      inputMode="decimal"
      {...props}
      value={value ?? ''}
      onChange={(text) => onChange(text === '' ? null : Number(text))}
    />
  );
}
