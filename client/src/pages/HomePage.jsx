import { useState } from 'react';
import { TEMPLATES } from '@shared/constants';
import { LandingPage } from '@/components/landing/LandingPage';
import { Logo } from '@/components/layout/Logo';
import { Button } from '@/components/ui/Button';
import { Segmented } from '@/components/ui/Segmented';
import { useOrganization } from '@/hooks/useSession';
import { useTitle } from '@/hooks/useTitle';
import { sampleEvent } from '@/lib/sampleEvent';

const FEATURES = [
  ['Design the page', 'Pick a template, set your colors and font, and add a schedule, speakers, sponsors or questions. No code.'],
  ['Ask what you need', 'Build the registration form from ten field types and decide which answers are mandatory.'],
  ['Control the seats', 'Split seats into ticket categories. Registration stops by itself when they run out.'],
  ['Know who is coming', 'Search and filter participants, follow registrations day by day and export them to a spreadsheet.'],
];

export function HomePage() {
  useTitle();
  const [template, setTemplate] = useState('classic');
  const { data: organization } = useOrganization();

  return (
    <div className="bg-white">
      <header className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-4 sm:px-6">
        <Logo />
        {organization ? (
          <Button to="/dashboard">Go to dashboard</Button>
        ) : (
          <div className="flex gap-1 sm:gap-2">
            <Button variant="ghost" to="/login">Log in</Button>
            <Button to="/signup">Sign up</Button>
          </div>
        )}
      </header>

      <main>
        <section className="mx-auto grid max-w-7xl gap-10 px-4 pb-16 pt-8 sm:px-6 lg:grid-cols-[5fr_7fr] lg:items-center lg:gap-14 lg:pt-14">
          <div>
            <h1 className="font-display text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">Put your event’s name up in lights</h1>
            <p className="mt-5 max-w-lg text-lg text-muted">
              Marquee gives your organization a public page for every event, a registration form and a list of everyone who signed up. Registrations are always free.
            </p>
            <Button size="lg" className="mt-8" to={organization ? '/events/new' : '/signup'}>Create your first event</Button>
          </div>

          <div className="min-w-0">
            <div className="mb-3 max-w-sm"><Segmented label="Try a template" options={Object.entries(TEMPLATES)} value={template} onChange={setTemplate} /></div>
            {/* The real page component with example content. `inert` keeps its form out of the tab order. */}
            <div inert className="h-[28rem] overflow-hidden rounded-xl border-4 border-ink sm:h-[34rem]">
              <div style={{ zoom: 0.75 }}><LandingPage event={sampleEvent(template)} isPreview /></div>
            </div>
          </div>
        </section>

        <section className="bg-brand-dark text-white">
          <dl className="mx-auto grid max-w-7xl gap-x-10 gap-y-8 px-4 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
            {FEATURES.map(([title, text]) => (
              <div key={title} className="border-t-2 border-bulb pt-4">
                <dt className="font-display text-xl font-bold">{title}</dt>
                <dd className="mt-2 text-white/85">{text}</dd>
              </div>
            ))}
          </dl>
        </section>
      </main>
      <footer className="bg-brand-dark px-4 pb-8 text-center text-sm text-white/80">
        <a href="/admin/login" className="underline">Platform admin</a>
      </footer>
    </div>
  );
}
