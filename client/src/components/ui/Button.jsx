import { LoaderCircle } from 'lucide-react';
import { Link } from 'react-router';

const VARIANTS = {
  primary: 'bg-brand text-white hover:bg-brand-dark',
  secondary: 'border border-line bg-white text-ink hover:bg-ground',
  ghost: 'text-muted hover:bg-ground hover:text-ink',
  danger: 'bg-danger text-white hover:bg-danger/90',
  dangerGhost: 'text-danger hover:bg-danger-soft',
};

const SIZES = {
  sm: 'min-h-9 px-3 text-sm',
  md: 'min-h-10 px-4 text-sm',
  lg: 'min-h-12 px-5 text-base',
  icon: 'size-9 shrink-0',
};

/** A button, or a link that looks like one when `to` or `href` is given. */
export function Button({ variant = 'primary', size = 'md', icon: Icon, loading, className = '', children, ...props }) {
  const classes = `inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTS[variant]} ${SIZES[size]} ${className}`;
  const content = (
    <>
      {loading ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : Icon && <Icon className="size-4" aria-hidden />}
      {children}
    </>
  );
  if (props.to) return <Link className={classes} {...props}>{content}</Link>;
  if (props.href) return <a className={classes} {...props}>{content}</a>;
  return (
    <button type="button" className={classes} {...props} disabled={loading || props.disabled}>
      {content}
    </button>
  );
}
