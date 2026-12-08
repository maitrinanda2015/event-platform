import { useId } from 'react';
import { CORNERS, FONTS, TEMPLATES } from '@shared/constants';
import { Alert } from '@/components/ui/Feedback';
import { Segmented } from '@/components/ui/Segmented';
import { FONT_STACKS, contrast } from '@/lib/theme';

const PALETTES = [
  { name: 'Pine', primary: '#0b5d51', background: '#ffffff', text: '#14211e' },
  { name: 'Cobalt', primary: '#1d4ed8', background: '#ffffff', text: '#0f172a' },
  { name: 'Berry', primary: '#9d174d', background: '#fff7fa', text: '#2b0a18' },
  { name: 'Tangerine', primary: '#ea580c', background: '#ffffff', text: '#1c1917' },
  { name: 'Midnight', primary: '#facc15', background: '#12132b', text: '#f4f4fb' },
  { name: 'Mono', primary: '#111111', background: '#ffffff', text: '#111111' },
];

const COLORS = [['primary', 'Main color'], ['background', 'Background'], ['text', 'Text']];

// A small drawing of where each template puts the image (dark) and the text (lines).
const TEMPLATE_SKETCHES = {
  classic: <><rect width="60" height="20" className="fill-muted/60" /><rect x="5" y="25" width="34" height="5" className="fill-ink" /><rect x="5" y="33" width="22" height="3" className="fill-muted/60" /></>,
  split: <><rect x="30" width="30" height="42" className="fill-muted/60" /><rect x="5" y="13" width="20" height="5" className="fill-ink" /><rect x="5" y="22" width="14" height="3" className="fill-muted/60" /></>,
  poster: <><rect x="5" y="4" width="50" height="7" className="fill-ink" /><rect x="5" y="13" width="36" height="7" className="fill-ink" /><rect x="5" y="25" width="50" height="17" className="fill-muted/60" /></>,
};

function OptionCards({ legend, options, value, onChange, columns, renderOption }) {
  const name = useId();
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-semibold">{legend}</legend>
      <div className={`grid gap-2 ${columns}`}>
        {options.map(([optionValue, label]) => (
          <label
            key={optionValue}
            className="rounded-lg border border-line bg-white p-2.5 text-sm font-semibold has-checked:border-brand has-checked:ring-1 has-checked:ring-brand has-focus-visible:outline-2 has-focus-visible:outline-brand"
          >
            <input type="radio" name={name} className="sr-only" checked={value === optionValue} onChange={() => onChange(optionValue)} />
            {renderOption(optionValue, label)}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Template, colors, font and corners. */
export function DesignPanel({ draft, update }) {
  const { theme, template } = draft;
  const setTheme = (changes) => update({ theme: { ...theme, ...changes } });

  return (
    <div className="space-y-6">
      <OptionCards
        legend="Template"
        options={Object.entries(TEMPLATES)}
        value={template}
        onChange={(value) => update({ template: value })}
        columns="grid-cols-3"
        renderOption={(value, label) => (
          <>
            <svg viewBox="0 0 60 42" aria-hidden className="mb-2 w-full rounded border border-line">{TEMPLATE_SKETCHES[value]}</svg>
            {label}
          </>
        )}
      />

      <div>
        <p className="mb-2 text-sm font-semibold">Ready-made colors</p>
        <div className="grid grid-cols-3 gap-2">
          {PALETTES.map(({ name, ...colors }) => (
            <button key={name} type="button" onClick={() => setTheme(colors)} className="rounded-lg border border-line bg-white p-2 text-left text-sm font-semibold hover:border-brand">
              <span aria-hidden className="mb-1.5 flex h-6 overflow-hidden rounded border border-line">
                {Object.values(colors).map((color, index) => <span key={index} className="flex-1" style={{ background: color }} />)}
              </span>
              {name}
            </button>
          ))}
        </div>
      </div>

      <fieldset className="space-y-2">
        <legend className="mb-2 text-sm font-semibold">Your own colors</legend>
        {COLORS.map(([key, label]) => (
          <label key={key} className="flex items-center justify-between gap-3 rounded-lg border border-line bg-white px-3 py-2 text-sm">
            {label}
            <span className="flex items-center gap-2">
              <span className="text-muted uppercase tabular-nums">{theme[key]}</span>
              <input type="color" value={theme[key]} onChange={(event) => setTheme({ [key]: event.target.value })} className="h-8 w-11 rounded" />
            </span>
          </label>
        ))}
        {contrast(theme.text, theme.background) < 4.5 && (
          <Alert tone="warning">The text is hard to read on this background. Choose colors that differ more.</Alert>
        )}
      </fieldset>

      <OptionCards
        legend="Font"
        options={Object.entries(FONTS)}
        value={theme.font}
        onChange={(font) => setTheme({ font })}
        columns="grid-cols-1"
        renderOption={(value, label) => <span className="text-base" style={{ fontFamily: FONT_STACKS[value] }}>{label}</span>}
      />

      <Segmented label="Corners" options={Object.entries(CORNERS)} value={theme.corners} onChange={(corners) => setTheme({ corners })} />
    </div>
  );
}
