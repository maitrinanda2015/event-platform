import { ChevronDown, ChevronUp, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { TextAreaField, TextField } from '@/components/ui/Field';
import { ImageUpload } from '@/components/ui/ImageUpload';
import { move, removeAt, updateAt } from '@/lib/immutable';
import { SECTION_EDITORS, emptyValues } from './sectionConfig';

const CONTROLS = { text: TextField, longText: TextAreaField, image: ImageUpload };

/** Renders the inputs described by a list of field definitions. */
function ContentFields({ fields, values, onChange, errors, path }) {
  return fields.map(({ name, kind, ...field }) => {
    const Control = CONTROLS[kind];
    return (
      <Control
        key={name}
        {...field}
        value={values[name]}
        error={errors[`${path}.${name}`]}
        onChange={(value) => onChange({ [name]: value })}
      />
    );
  });
}

function ItemList({ itemName, fields, items, onChange, errors, path }) {
  return (
    <div className="space-y-3">
      {items.map((item, index) => {
        const label = `${itemName} ${index + 1}`;
        return (
          <div key={index} role="group" aria-label={label} className="rounded-lg border border-line p-3">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-sm font-semibold first-letter:uppercase">{label}</p>
              <div className="flex">
                <Button variant="ghost" size="icon" icon={ChevronUp} aria-label={`Move ${label} up`} disabled={index === 0} onClick={() => onChange(move(items, index, index - 1))} />
                <Button variant="ghost" size="icon" icon={ChevronDown} aria-label={`Move ${label} down`} disabled={index === items.length - 1} onClick={() => onChange(move(items, index, index + 1))} />
                <Button variant="dangerGhost" size="icon" icon={Trash2} aria-label={`Remove ${label}`} onClick={() => onChange(removeAt(items, index))} />
              </div>
            </div>
            <div className="space-y-3">
              <ContentFields
                fields={fields}
                values={item}
                errors={errors}
                path={`${path}.${index}`}
                onChange={(changes) => onChange(updateAt(items, index, changes))}
              />
            </div>
          </div>
        );
      })}
      <Button variant="secondary" size="sm" icon={Plus} onClick={() => onChange([...items, emptyValues(fields)])}>
        Add {itemName}
      </Button>
    </div>
  );
}

export function SectionEditor({ section, index, onChange, errors }) {
  const { item, fields } = SECTION_EDITORS[section.type];
  const path = `sections.${index}.content`;
  return (
    <div className="space-y-4">
      <TextField label="Heading" maxLength={120} value={section.title} error={errors[`sections.${index}.title`]} onChange={(title) => onChange({ title })} />
      {item ? (
        <ItemList
          itemName={item}
          fields={fields}
          items={section.content.items}
          errors={errors}
          path={`${path}.items`}
          onChange={(items) => onChange({ content: { items } })}
        />
      ) : (
        <ContentFields
          fields={fields}
          values={section.content}
          errors={errors}
          path={path}
          onChange={(changes) => onChange({ content: { ...section.content, ...changes } })}
        />
      )}
    </div>
  );
}
