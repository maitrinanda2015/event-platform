const TONES = {
  success: 'bg-brand-soft text-brand-dark',
  warning: 'bg-warn-soft text-warn',
  danger: 'bg-danger-soft text-danger',
  neutral: 'bg-line text-ink',
};

export function Badge({ tone = 'neutral', children }) {
  return <span className={`inline-block whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-semibold ${TONES[tone]}`}>{children}</span>;
}
