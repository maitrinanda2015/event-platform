import { useRef } from 'react';
import { SECTION_TYPES } from '@shared/constants';
import { themeStyle } from '@/lib/theme';
import { Hero } from './Hero';
import { RegistrationForm } from './RegistrationForm';
import { SECTIONS } from './sections';

const LAYOUTS = {
  classic: {
    wrapper: 'mx-auto max-w-5xl px-5 @2xl:px-8',
    section: 'py-10 @2xl:py-12',
    title: 'mb-6 text-2xl @2xl:text-3xl',
  },
  split: {
    wrapper: 'mx-auto max-w-6xl px-5 @2xl:px-12',
    section: 'grid gap-6 border-t border-(--lp-line) py-10 @4xl:grid-cols-[16rem_1fr] @4xl:gap-12 @4xl:py-14',
    title: 'text-2xl',
  },
  poster: {
    wrapper: 'px-5 @2xl:px-10',
    section: 'max-w-6xl py-10 @2xl:py-14',
    title: 'mb-6 text-3xl uppercase @2xl:text-5xl',
  },
};

function Section({ title, layout, children }) {
  return (
    <section className={layout.section}>
      <h2 className={`min-w-0 wrap-break-word font-bold leading-tight tracking-tight ${layout.title}`}>{title}</h2>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

/**
 * The event page. The public site, the live preview in the builder and the full preview all
 * render this component, so what the organizer sees is what visitors get. Its breakpoints are
 * container queries (@2xl:), so it adapts to the preview pane and not to the whole window.
 */
export function LandingPage({ event, isPreview = false, onSubmit }) {
  const registerRef = useRef(null);
  const { sections, template, theme } = event.landingPage;
  const layout = LAYOUTS[template];

  return (
    <div className="landing @container min-h-full" style={themeStyle(theme)}>
      {event.availability.state === 'cancelled' && (
        <p role="status" className="bg-danger px-5 py-3 text-center font-semibold text-white">This event has been cancelled.</p>
      )}
      <Hero event={event} onRegister={() => registerRef.current.scrollIntoView({ behavior: 'smooth' })} />
      <main className={layout.wrapper}>
        {sections.map(({ id, type, title, content }) => {
          const { Component, isFilled } = SECTIONS[type];
          const filled = isFilled(content, event);
          if (!filled && !isPreview) return null;
          return (
            <div key={id} id={`section-${id}`}>
              <Section title={title || SECTION_TYPES[type]} layout={layout}>
                {filled ? (
                  <Component content={content} event={event} title={title} />
                ) : (
                  <p className="rounded-(--lp-radius) border border-dashed border-(--lp-line) p-5 text-(--lp-muted)">
                    Empty for now. Visitors will not see this section until you add something to it.
                  </p>
                )}
              </Section>
            </div>
          );
        })}
        <div ref={registerRef}>
          <Section title="Register" layout={layout}>
            <RegistrationForm event={event} isPreview={isPreview} onSubmit={onSubmit} />
          </Section>
        </div>
      </main>
      <footer className="border-t border-(--lp-line) px-5 py-6 text-center text-sm text-(--lp-muted)">
        {event.organizerName} · Page made with Marquee
      </footer>
    </div>
  );
}
