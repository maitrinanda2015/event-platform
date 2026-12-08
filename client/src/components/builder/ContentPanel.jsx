import { Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { SECTION_TYPES } from '@shared/constants';
import { Button } from '@/components/ui/Button';
import { TextAreaField, TextField } from '@/components/ui/Field';
import { ImageUpload } from '@/components/ui/ImageUpload';
import { SortableList } from '@/components/ui/SortableList';
import { removeAt, updateAt } from '@/lib/immutable';
import { SectionEditor } from './SectionEditor';
import { createSection } from './sectionConfig';

function HeroEditor({ hero, errors, onChange }) {
  const bind = (field) => ({ value: hero[field], error: errors[`hero.${field}`], onChange: (value) => onChange({ [field]: value }) });
  return (
    <div className="card space-y-4 p-4">
      <h2 className="font-display font-bold">Top of the page</h2>
      <TextField label="Heading" maxLength={160} {...bind('heading')} />
      <TextAreaField label="Text below the heading" rows={2} maxLength={400} {...bind('subheading')} />
      <TextField label="Button label" maxLength={40} {...bind('buttonLabel')} />
      <ImageUpload label="Banner" hint="Leave empty to use the event banner." {...bind('image')} />
    </div>
  );
}

function AddSection({ onAdd }) {
  return (
    <div className="card p-4">
      <h2 className="mb-3 font-display font-bold">Add a section</h2>
      <div className="flex flex-wrap gap-2">
        {Object.entries(SECTION_TYPES).map(([type, label]) => (
          <Button key={type} variant="secondary" size="sm" icon={Plus} onClick={() => onAdd(type)}>{label}</Button>
        ))}
      </div>
    </div>
  );
}

/** The words, images and sections of the page. */
export function ContentPanel({ draft, errors, update, onSectionOpen }) {
  const { hero, sections } = draft;
  const [openId, setOpenId] = useState(null);

  const open = (id) => {
    setOpenId(id);
    if (id) onSectionOpen(id);
  };

  const add = (type) => {
    const section = createSection(type);
    update({ sections: [...sections, section] });
    open(section.id);
  };

  const hasError = (index) => Object.keys(errors).some((path) => path.startsWith(`sections.${index}.`));

  return (
    <div className="space-y-4">
      <HeroEditor hero={hero} errors={errors} onChange={(changes) => update({ hero: { ...hero, ...changes } })} />
      <div>
        <h2 className="mb-2 font-display font-bold">Sections</h2>
        {sections.length === 0 && <p className="text-sm text-muted">No sections yet. Add one below.</p>}
        <SortableList
          items={sections}
          onChange={(next) => update({ sections: next })}
          getLabel={(section) => section.title || SECTION_TYPES[section.type]}
          renderItem={(section, index, controls) => {
            const isOpen = section.id === openId;
            const name = section.title || SECTION_TYPES[section.type];
            return (
              <div className={`card ${hasError(index) ? 'border-danger' : ''}`}>
                <div className="flex items-center gap-1 p-1.5">
                  {controls}
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => open(isOpen ? null : section.id)}
                    className="min-w-0 flex-1 rounded-md px-1 py-2 text-left"
                  >
                    <span className="block truncate text-sm font-semibold">{name}</span>
                    {name !== SECTION_TYPES[section.type] && <span className="block truncate text-xs text-muted">{SECTION_TYPES[section.type]}</span>}
                  </button>
                  <Button variant="dangerGhost" size="icon" icon={Trash2} aria-label={`Remove section ${name}`} onClick={() => update({ sections: removeAt(sections, index) })} />
                </div>
                {isOpen && (
                  <div className="border-t border-line p-4">
                    <SectionEditor
                      section={section}
                      index={index}
                      errors={errors}
                      onChange={(changes) => update({ sections: updateAt(sections, index, changes) })}
                    />
                  </div>
                )}
              </div>
            );
          }}
        />
      </div>
      <AddSection onAdd={add} />
    </div>
  );
}
