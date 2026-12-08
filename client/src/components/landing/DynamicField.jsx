import { useId } from 'react';
import { MAX_FILE_MB, NAME_FIELD_ID } from '@shared/constants';

const INPUT_PROPS = {
  text: { type: 'text' },
  email: { type: 'email', autoComplete: 'email' },
  phone: { type: 'tel', autoComplete: 'tel' },
  number: { type: 'number', step: 'any' },
  date: { type: 'date' },
};

const ChoiceInput = ({ label, ...props }) => (
  <label className="flex min-h-11 items-center gap-3">
    <input className="size-5 shrink-0 accent-(--lp-primary)" {...props} />
    {label}
  </label>
);

function Control({ field, value, onChange, control }) {
  const handleText = (event) => onChange(event.target.value);

  switch (field.type) {
    case 'textarea':
      return <textarea {...control} className="lp-control" rows={4} placeholder={field.placeholder} value={value ?? ''} onChange={handleText} />;
    case 'dropdown':
      return (
        <select {...control} className="lp-control" value={value ?? ''} onChange={handleText}>
          <option value="">{field.placeholder || 'Choose an option'}</option>
          {field.options.map((option, index) => <option key={index}>{option}</option>)}
        </select>
      );
    case 'radio':
      return field.options.map((option, index) => (
        <ChoiceInput key={index} type="radio" name={control.id} label={option} checked={value === option} onChange={() => onChange(option)} />
      ));
    case 'checkbox': {
      const selected = value ?? [];
      const toggle = (option) =>
        onChange(selected.includes(option) ? selected.filter((item) => item !== option) : [...selected, option]);
      return field.options.map((option, index) => (
        <ChoiceInput key={index} type="checkbox" label={option} checked={selected.includes(option)} onChange={() => toggle(option)} />
      ));
    }
    case 'file':
      return (
        <input
          {...control}
          type="file"
          accept=".pdf,image/png,image/jpeg,image/webp,image/gif"
          className="lp-control file:mr-3 file:font-semibold"
          onChange={(event) => onChange(event.target.files[0] ?? null)}
        />
      );
    default:
      return (
        <input
          {...control}
          {...INPUT_PROPS[field.type]}
          {...(field.id === NAME_FIELD_ID && { autoComplete: 'name' })}
          className="lp-control"
          placeholder={field.placeholder}
          value={value ?? ''}
          onChange={handleText}
        />
      );
  }
}

/** Renders one field from the organizer's form, whatever its type. */
export function DynamicField({ field, value, error, onChange }) {
  const id = useId();
  const errorId = `${id}-error`;
  // Several inputs share one label here, which is what fieldset and legend are for.
  const isGroup = field.type === 'radio' || field.type === 'checkbox';
  const Wrapper = isGroup ? 'fieldset' : 'div';
  const Label = isGroup ? 'legend' : 'label';
  const isWide = isGroup || field.type === 'textarea' || field.type === 'file';

  return (
    <Wrapper data-field={field.id} className={`min-w-0 ${isWide ? '@2xl:col-span-2' : ''}`} aria-describedby={isGroup && error ? errorId : undefined}>
      <Label {...(!isGroup && { htmlFor: id })} className="mb-1.5 block font-semibold wrap-break-word">
        {field.label}
        {field.required ? <span aria-hidden> *</span> : <span className="font-normal text-(--lp-muted)"> (optional)</span>}
      </Label>
      <Control
        key={field.type}
        field={field}
        value={value}
        onChange={onChange}
        control={{
          id,
          'aria-invalid': Boolean(error),
          'aria-required': field.required,
          'aria-describedby': error ? errorId : undefined,
        }}
      />
      {field.type === 'file' && <p className="mt-1.5 text-sm text-(--lp-muted)">PDF or image, up to {MAX_FILE_MB} MB</p>}
      {error && <p id={errorId} className="mt-1.5 text-sm font-semibold text-(--lp-danger)">{error}</p>}
    </Wrapper>
  );
}
