import { Link } from 'react-router';

export function Logo({ to = '/' }) {
  return (
    <Link to={to} className="flex items-center gap-2 font-display text-xl font-extrabold tracking-tight">
      <img src="/favicon.svg" alt="" className="size-8" />
      Marquee
    </Link>
  );
}
