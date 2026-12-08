import { CalendarDays, Clock, MapPin, Ticket, Video } from 'lucide-react';
import { formatLongDate, formatTimeRange, plural } from '@/lib/format';

function Facts({ event, className = '' }) {
  const isOnline = event.mode === 'online';
  const { seatsLeft } = event.availability;
  const facts = [
    [CalendarDays, formatLongDate(event.startsAt, event.timezone)],
    [Clock, formatTimeRange(event)],
    [isOnline ? Video : MapPin, isOnline ? 'Online event' : event.venue],
    [Ticket, seatsLeft > 0 ? `${plural(seatsLeft, 'seat')} left` : 'All seats are taken'],
  ];
  return (
    <ul className={`grid gap-x-8 gap-y-2.5 ${className}`}>
      {facts.map(([Icon, text]) => (
        <li key={text} className="flex items-start gap-2.5 font-medium">
          <Icon className="mt-0.5 size-5 shrink-0" aria-hidden />
          <span className="min-w-0 wrap-break-word">{text}</span>
        </li>
      ))}
    </ul>
  );
}

function HeroText({ event, headingClass }) {
  const { hero } = event.landingPage;
  return (
    <>
      {event.logo && <img src={event.logo} alt="" className="mb-6 max-h-16 max-w-48 object-contain" />}
      <h1 className={`wrap-break-word font-bold leading-[1.08] tracking-tight ${headingClass}`}>{hero.heading || event.name}</h1>
      {hero.subheading && <p className="mt-4 max-w-2xl whitespace-pre-line text-lg leading-relaxed @2xl:text-xl">{hero.subheading}</p>}
    </>
  );
}

function RegisterButton({ event, onRegister, inverted = false }) {
  const colors = inverted ? 'bg-(--lp-on-primary) text-(--lp-primary)' : 'bg-(--lp-primary) text-(--lp-on-primary)';
  return (
    <button type="button" className={`lp-button mt-8 ${colors}`} onClick={onRegister}>
      {event.availability.isOpen ? event.landingPage.hero.buttonLabel || 'Register now' : 'See registration status'}
    </button>
  );
}

/** The banner fills the width, with the text on a panel of the theme color below it. */
function ClassicHero({ event, image, onRegister }) {
  return (
    <header className="bg-(--lp-primary) text-(--lp-on-primary) [--focus:var(--lp-on-primary)]">
      {image && <img src={image} alt="" className="h-56 w-full object-cover @2xl:h-96" />}
      <div className="mx-auto grid max-w-5xl gap-8 px-5 py-10 @2xl:px-8 @2xl:py-14 @4xl:grid-cols-[1fr_auto] @4xl:items-end">
        <div className="min-w-0">
          <HeroText event={event} headingClass="text-4xl @2xl:text-5xl" />
          <RegisterButton event={event} onRegister={onRegister} inverted />
        </div>
        <Facts event={event} className="@4xl:max-w-72" />
      </div>
    </header>
  );
}

/** Text on one side, image on the other. */
function SplitHero({ event, image, onRegister }) {
  return (
    <header className="grid @4xl:min-h-[34rem] @4xl:grid-cols-2">
      <div className="flex min-w-0 flex-col items-start justify-center px-5 py-12 @2xl:px-12 @4xl:pl-[max(3rem,calc(50cqw-33rem))]">
        <HeroText event={event} headingClass="max-w-full text-4xl @2xl:text-5xl" />
        <Facts event={event} className="mt-7 text-(--lp-muted)" />
        <RegisterButton event={event} onRegister={onRegister} />
      </div>
      <div className="relative h-72 bg-(--lp-primary) @4xl:h-auto">
        {image && <img src={image} alt="" className="absolute inset-0 size-full object-cover" />}
      </div>
    </header>
  );
}

/** Oversized title first, like a printed poster. */
function PosterHero({ event, image, onRegister }) {
  return (
    <header className="px-5 pt-10 @2xl:px-10 @2xl:pt-14">
      <HeroText event={event} headingClass="text-5xl uppercase @2xl:text-7xl @5xl:text-8xl" />
      <div className="mt-8 border-y-4 border-(--lp-primary) py-6">
        <Facts event={event} className="@2xl:grid-cols-2" />
      </div>
      <RegisterButton event={event} onRegister={onRegister} />
      {image && <img src={image} alt="" className="mt-10 max-h-[36rem] w-full rounded-(--lp-radius) object-cover" />}
    </header>
  );
}

const HEROES = { classic: ClassicHero, split: SplitHero, poster: PosterHero };

export function Hero({ event, onRegister }) {
  const TemplateHero = HEROES[event.landingPage.template];
  return <TemplateHero event={event} image={event.landingPage.hero.image || event.banner} onRegister={onRegister} />;
}
