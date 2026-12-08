import { Logo } from './Logo';

export function AuthLayout({ title, children, footer }) {
  return (
    <div className="flex min-h-dvh flex-col items-center px-4 py-8 sm:py-14">
      <Logo />
      <main className="card mt-8 w-full max-w-lg p-5 sm:p-8">
        <h1 className="mb-6 font-display text-2xl font-bold">{title}</h1>
        {children}
      </main>
      <p className="mt-6 text-center text-muted">{footer}</p>
    </div>
  );
}
