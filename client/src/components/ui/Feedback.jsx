import { CircleAlert } from 'lucide-react';
import { Button } from './Button';

export function Skeleton({ className = '' }) {
  return <div className={`animate-pulse rounded-lg bg-line/70 ${className}`} />;
}

export function PageSkeleton() {
  return (
    <div role="status" aria-label="Loading" className="space-y-6">
      <Skeleton className="h-9 w-64 max-w-full" />
      <div className="grid gap-4 sm:grid-cols-3">
        <Skeleton className="h-24" />
        <Skeleton className="h-24" />
        <Skeleton className="h-24" />
      </div>
      <Skeleton className="h-72" />
    </div>
  );
}

export function EmptyState({ icon: Icon, title, children, action }) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      {Icon && <Icon className="mb-3 size-8 text-brand" aria-hidden />}
      <p className="font-display text-lg font-bold">{title}</p>
      {children && <p className="mt-1 max-w-sm text-muted">{children}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({ error, onRetry }) {
  return (
    <EmptyState
      icon={CircleAlert}
      title={error.status === 404 ? 'We could not find this' : 'This did not load'}
      action={onRetry && error.status !== 404 && <Button variant="secondary" onClick={() => onRetry()}>Try again</Button>}
    >
      {error.message}
    </EmptyState>
  );
}

const ALERT_STYLES = {
  error: 'bg-danger-soft text-danger',
  warning: 'bg-warn-soft text-warn',
  info: 'bg-brand-soft text-brand-dark',
};

export function Alert({ tone = 'error', children }) {
  return (
    <div role={tone === 'error' ? 'alert' : undefined} className={`rounded-lg px-4 py-3 text-sm font-medium ${ALERT_STYLES[tone]}`}>
      {children}
    </div>
  );
}
