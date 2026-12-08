import { formatNumber } from '@/lib/format';

/** A row of headline numbers: [[label, value], ...] */
export function StatRow({ stats }) {
  return (
    <dl className="card grid divide-line max-sm:divide-y sm:auto-cols-fr sm:grid-flow-col sm:divide-x">
      {stats.map(([label, value]) => (
        <div key={label} className="flex items-baseline justify-between gap-3 px-5 py-3 sm:block sm:py-5">
          <dt className="text-sm font-medium text-muted">{label}</dt>
          <dd className="font-display text-2xl font-bold sm:mt-1 sm:text-3xl">{formatNumber(value)}</dd>
        </div>
      ))}
    </dl>
  );
}
