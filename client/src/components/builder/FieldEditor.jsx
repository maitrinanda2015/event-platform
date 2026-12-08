import { Plus, X } from 'lucide-react';
import { CHOICE_TYPES, FIELD_TYPES, LENGTH_RULE_TYPES, LOCKED_FIELD_IDS } from '@shared/constants';
import { Button } from '@/components/ui/Button';
import { NumberField, SelectField, TextField } from '@/components/ui/Field';
import { removeAt } from '@/lib/immutable';

function OptionsEditor({ options, onChange, error }) {
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-semibold">Options</legend>
      <div className="space-y-2">
        {options.map((option, index) => (
          <div key={index} className="flex gap-1">
            <input
              className="control"
              aria-label={`Option ${index + 1}`}
              maxLength={120}
              value={option}
              onChange={(event) => onChange(options.map((item, i) => (i === index ? event.target.value : item)))}
            />
            <Button variant="ghost" size="icon" icon={X} aria-label={`Remove option ${index + 1}`} onClick={() => onChange(removeAt(options, index))} />
          </div>
        ))}
        <Button variant="secondary" size="sm" icon={Plus} onClick={() => onChange([...options, ''])}>Add option</Button>
      </div>
      {error && <p className="mt-1.5 text-sm font-medium text-danger">{error}</p>}
    </fieldset>
  );
}

function RulePair({ labels, names, rules, onChange, errors, path }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {names.map((name, index) => (
        <NumberField
          key={name}
          label={labels[index]}
          placeholder="No limit"
          value={rules[name]}
          error={errors[`${path}.rules.${name}`]}
          onChange={(value) => onChange({ ...rules, [name]: value })}
        />
      ))}
    </div>
  );
}

/** Settings of one form field. Name and email keep their type and stay required. */
export function FieldEditor({ field, index, errors, onChange }) {
  const isLocked = LOCKED_FIELD_IDS.includes(field.id);
  const path = `fields.${index}`;
  const rules = { rules: field.rules, errors, path, onChange: (value) => onChange({ rules: value }) };
  const hasPlaceholder = !['radio', 'checkbox', 'date', 'file'].includes(field.type);

  const changeType = (type) => {
    const needsOptions = CHOICE_TYPES.includes(type) && field.options.length === 0;
    onChange({ type, ...(needsOptions && { options: ['Option 1', 'Option 2'] }) });
  };

  return (
    <div className="space-y-4">
      <TextField label="Label" required maxLength={120} value={field.label} error={errors[`${path}.label`]} onChange={(label) => onChange({ label })} />
      <SelectField label="Type" options={Object.entries(FIELD_TYPES)} value={field.type} disabled={isLocked} onChange={changeType} />
      {CHOICE_TYPES.includes(field.type) && (
        <OptionsEditor options={field.options} error={errors[`${path}.options`]} onChange={(options) => onChange({ options })} />
      )}
      {hasPlaceholder && (
        <TextField label="Example text inside the field" maxLength={120} value={field.placeholder} onChange={(placeholder) => onChange({ placeholder })} />
      )}
      {LENGTH_RULE_TYPES.includes(field.type) && (
        <RulePair labels={['Fewest characters', 'Most characters']} names={['minLength', 'maxLength']} {...rules} />
      )}
      {field.type === 'number' && <RulePair labels={['Lowest number', 'Highest number']} names={['min', 'max']} {...rules} />}
      <label className="flex items-center gap-2.5 text-sm font-semibold">
        <input type="checkbox" className="size-4 accent-brand" checked={field.required} disabled={isLocked} onChange={(event) => onChange({ required: event.target.checked })} />
        Mandatory
      </label>
      {isLocked && <p className="text-sm text-muted">Name and email are always collected, because the confirmation email needs them.</p>}
    </div>
  );
}
