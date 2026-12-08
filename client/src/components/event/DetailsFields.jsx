import { EVENT_CATEGORIES } from '@shared/constants';
import { SelectField, TextAreaField, TextField } from '@/components/ui/Field';
import { ImageUpload } from '@/components/ui/ImageUpload';
import { Segmented } from '@/components/ui/Segmented';
import { browserTimezone } from '@/lib/format';

function Group({ title, children }) {
  return (
    <section className="card p-5 sm:p-6">
      <h2 className="mb-5 font-display text-lg font-bold">{title}</h2>
      <div className="grid gap-5 sm:grid-cols-6">{children}</div>
    </section>
  );
}

/** Used both to create an event and to edit its details. */
export function DetailsFields({ draft, errors, update }) {
  const bind = (field) => ({ value: draft[field], error: errors[field], onChange: (value) => update({ [field]: value }) });

  return (
    <div className="max-w-3xl space-y-5">
      <Group title="The event">
        <TextField label="Event name" required className="sm:col-span-4" placeholder="TechFest 2027" maxLength={120} {...bind('name')} />
        <SelectField
          label="Category"
          required
          className="sm:col-span-2"
          placeholder="Choose"
          options={EVENT_CATEGORIES.map((category) => [category, category])}
          {...bind('category')}
        />
        <TextAreaField
          label="Description"
          required
          className="sm:col-span-6"
          rows={5}
          maxLength={5000}
          hint="Shown on the event page. You can write a different text for the page in the next step."
          {...bind('description')}
        />
      </Group>

      <Group title="When and where">
        <TextField label="Date" type="date" required className="sm:col-span-2" {...bind('date')} error={errors.startsAt} />
        <TextField label="Start time" type="time" required className="sm:col-span-2" {...bind('startTime')} />
        <TextField label="End time" type="time" required className="sm:col-span-2" {...bind('endTime')} error={errors.endsAt} />
        <p className="-mt-2 text-sm text-muted sm:col-span-6">Times are in your time zone, {browserTimezone()}.</p>
        <div className="sm:col-span-6">
          <Segmented
            label="How people attend"
            options={[['offline', 'In person'], ['online', 'Online']]}
            value={draft.mode}
            onChange={(mode) => update({ mode })}
          />
        </div>
        {draft.mode === 'offline' ? (
          <TextField label="Venue" required className="sm:col-span-6" placeholder="Main auditorium, Block A, Pune" maxLength={300} {...bind('venue')} />
        ) : (
          <TextField
            label="Meeting link"
            type="url"
            className="sm:col-span-6"
            placeholder="https://"
            hint="Only people who register can see this link."
            {...bind('onlineUrl')}
          />
        )}
      </Group>

      <Group title="Organizer and contact">
        <TextField label="Organizer name" required className="sm:col-span-6" maxLength={120} {...bind('organizerName')} />
        <TextAreaField label="About the organizer" className="sm:col-span-6" rows={2} maxLength={1000} {...bind('organizerDetails')} />
        <TextField label="Contact email" type="email" required className="sm:col-span-3" {...bind('contactEmail')} />
        <TextField label="Contact phone" type="tel" className="sm:col-span-3" {...bind('contactPhone')} />
      </Group>

      <Group title="Images">
        <div className="sm:col-span-4">
          <ImageUpload label="Event banner" shape="h-40 w-full" hint="A wide image works best, for example 1600 × 900." {...bind('banner')} />
        </div>
        <div className="sm:col-span-2">
          <ImageUpload label="Event logo" shape="h-40 w-full" {...bind('logo')} />
        </div>
      </Group>
    </div>
  );
}
