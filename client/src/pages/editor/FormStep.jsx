import { Lock, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useOutletContext } from 'react-router';
import { FIELD_TYPES, LOCKED_FIELD_IDS } from '@shared/constants';
import { FieldEditor } from '@/components/builder/FieldEditor';
import { FIELD_PRESETS, createField, validateForm } from '@/components/builder/formConfig';
import { StepFooter } from '@/components/event/StepFooter';
import { RegistrationForm } from '@/components/landing/RegistrationForm';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Feedback';
import { SortableList } from '@/components/ui/SortableList';
import { useStepForm } from '@/hooks/useStepForm';
import { removeAt, updateAt } from '@/lib/immutable';
import { toPreviewEvent } from '@/lib/preview';
import { themeStyle } from '@/lib/theme';

export function FormStep() {
  const { event } = useOutletContext();
  const [openId, setOpenId] = useState(null);
  const { draft, errors, update, footer } = useStepForm({
    event,
    path: 'form',
    toDraft: ({ formFields }) => ({ fields: formFields }),
    validate: validateForm,
    nextStep: 'tickets',
  });
  const { fields } = draft;

  const add = (preset) => {
    const field = createField(preset);
    update({ fields: [...fields, field] });
    setOpenId(field.id);
  };

  const hasError = (index) => Object.keys(errors).some((path) => path.startsWith(`fields.${index}.`));
  const unusedPresets = FIELD_PRESETS.filter((preset) => !fields.some((field) => field.label === preset.label));

  return (
    <>
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <div className="min-w-0 space-y-4">
          <h2 className="font-display text-lg font-bold">What people fill in</h2>
          {errors.fields && <Alert>{errors.fields}</Alert>}
          <SortableList
            items={fields}
            onChange={(next) => update({ fields: next })}
            getLabel={(field) => field.label || 'new field'}
            renderItem={(field, index, controls) => {
              const isOpen = field.id === openId;
              return (
                <div className={`card ${hasError(index) ? 'border-danger' : ''}`}>
                  <div className="flex items-center gap-1 p-1.5">
                    {controls}
                    <button type="button" aria-expanded={isOpen} onClick={() => setOpenId(isOpen ? null : field.id)} className="min-w-0 flex-1 rounded-md px-1 py-1 text-left">
                      <span className="block truncate text-sm font-semibold">{field.label || 'New field'}</span>
                      <span className="block truncate text-xs text-muted">{FIELD_TYPES[field.type]}, {field.required ? 'mandatory' : 'optional'}</span>
                    </button>
                    {LOCKED_FIELD_IDS.includes(field.id) ? (
                      <Lock className="m-2.5 size-4 text-muted" aria-label="Always collected" />
                    ) : (
                      <Button variant="dangerGhost" size="icon" icon={Trash2} aria-label={`Remove field ${field.label}`} onClick={() => update({ fields: removeAt(fields, index) })} />
                    )}
                  </div>
                  {isOpen && (
                    <div className="border-t border-line p-4">
                      <FieldEditor field={field} index={index} errors={errors} onChange={(changes) => update({ fields: updateAt(fields, index, changes) })} />
                    </div>
                  )}
                </div>
              );
            }}
          />
          <div className="card p-4">
            <h3 className="mb-3 font-display font-bold">Add a field</h3>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" icon={Plus} onClick={() => add()}>Custom field</Button>
              {unusedPresets.map((preset) => (
                <Button key={preset.label} variant="secondary" size="sm" icon={Plus} onClick={() => add(preset)}>{preset.label}</Button>
              ))}
            </div>
          </div>
        </div>

        <div className="min-w-0 lg:sticky lg:top-20">
          <h2 className="mb-4 font-display text-lg font-bold">What visitors see</h2>
          <div className="landing @container rounded-xl border border-line p-5 lg:max-h-[calc(100dvh-13.5rem)] lg:overflow-y-auto" style={themeStyle(event.landingPage.theme)}>
            <RegistrationForm event={toPreviewEvent({ ...event, formFields: fields })} isPreview />
          </div>
        </div>
      </div>
      <StepFooter {...footer} />
    </>
  );
}
