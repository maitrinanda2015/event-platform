import { ExternalLink, Mail, Phone } from 'lucide-react';
import { getEmbedUrl } from '@/lib/video';

const Prose = ({ children }) => <p className="max-w-[68ch] whitespace-pre-line wrap-break-word leading-relaxed">{children}</p>;

const Picture = ({ src, alt = '', className = '' }) => (
  <img src={src} alt={alt} loading="lazy" className={`rounded-(--lp-radius) object-cover ${className}`} />
);

function TextAndImage({ body, image }) {
  return (
    <div className="space-y-6">
      {body && <Prose>{body}</Prose>}
      {image && <Picture src={image} className="max-h-[28rem] w-full" />}
    </div>
  );
}

function About({ content, event }) {
  return (
    <div className="space-y-6">
      <TextAndImage body={content.body || event.description} image={content.image} />
      <div>
        <p className="font-semibold">Organized by {event.organizerName}</p>
        {event.organizerDetails && (
          <p className="mt-1 max-w-[68ch] whitespace-pre-line text-(--lp-muted)">{event.organizerDetails}</p>
        )}
      </div>
    </div>
  );
}

function Highlights({ content }) {
  return (
    <ul className="grid gap-x-8 gap-y-6 @2xl:grid-cols-2">
      {content.items.map((item, index) => (
        <li key={index} className="border-t-2 border-(--lp-primary) pt-4">
          <h3 className="text-lg font-bold">{item.title}</h3>
          {item.text && <p className="mt-1 whitespace-pre-line text-(--lp-muted)">{item.text}</p>}
        </li>
      ))}
    </ul>
  );
}

function Schedule({ content }) {
  return (
    <ol className="divide-y divide-(--lp-line) border-y border-(--lp-line)">
      {content.items.map((item, index) => (
        <li key={index} className="grid gap-x-6 gap-y-1 py-4 @2xl:grid-cols-[9rem_1fr]">
          <p className="font-semibold tabular-nums">{item.time}</p>
          <div className="min-w-0">
            <h3 className="font-bold">{item.title}</h3>
            {item.description && <p className="mt-1 whitespace-pre-line text-(--lp-muted)">{item.description}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}

const initials = (name) => name.trim().split(/\s+/).map((word) => word[0]).slice(0, 2).join('').toUpperCase();

function Speakers({ content }) {
  return (
    <ul className="grid grid-cols-2 gap-x-5 gap-y-8 @2xl:grid-cols-3 @4xl:grid-cols-4">
      {content.items.map((speaker, index) => (
        <li key={index} className="min-w-0">
          {speaker.photo ? (
            <Picture src={speaker.photo} alt={speaker.name} className="aspect-square w-full" />
          ) : (
            <div aria-hidden className="grid aspect-square place-items-center rounded-(--lp-radius) bg-(--lp-surface) text-4xl font-bold text-(--lp-muted)">
              {initials(speaker.name)}
            </div>
          )}
          <h3 className="mt-3 text-lg font-bold wrap-break-word">{speaker.name}</h3>
          {speaker.role && <p className="font-medium text-(--lp-muted)">{speaker.role}</p>}
          {speaker.bio && <p className="mt-2 whitespace-pre-line text-sm text-(--lp-muted)">{speaker.bio}</p>}
        </li>
      ))}
    </ul>
  );
}

function Sponsor({ sponsor }) {
  // Always white, because most logos are drawn for a white background.
  const box = 'flex h-28 items-center justify-center rounded-(--lp-radius) border border-(--lp-line) bg-white p-4 text-center font-bold text-neutral-900';
  const content = sponsor.logo ? (
    <img src={sponsor.logo} alt={sponsor.name} loading="lazy" className="max-h-full max-w-full object-contain" />
  ) : (
    sponsor.name
  );
  return sponsor.url ? (
    <a href={sponsor.url} target="_blank" rel="noopener noreferrer" className={box}>{content}</a>
  ) : (
    <div className={box}>{content}</div>
  );
}

function Sponsors({ content }) {
  return (
    <ul className="grid grid-cols-2 gap-4 @2xl:grid-cols-3 @4xl:grid-cols-4">
      {content.items.map((sponsor, index) => <li key={index}><Sponsor sponsor={sponsor} /></li>)}
    </ul>
  );
}

function Venue({ content, event }) {
  const address = content.address || event.venue;
  return (
    <div className="space-y-5">
      {address && (
        <div>
          <p className="whitespace-pre-line text-lg font-semibold">{address}</p>
          <a
            className="mt-2 inline-flex items-center gap-1.5 font-semibold underline underline-offset-4"
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            Open in Google Maps <ExternalLink className="size-4" aria-hidden />
          </a>
        </div>
      )}
      <TextAndImage body={content.directions} image={content.image} />
    </div>
  );
}

function Faqs({ content }) {
  return (
    <div className="divide-y divide-(--lp-line) border-y border-(--lp-line)">
      {content.items.map((item, index) => (
        <details key={index} className="group">
          <summary className="flex list-none items-start justify-between gap-4 py-4 font-bold [&::-webkit-details-marker]:hidden">
            {item.question}
            <span aria-hidden className="text-xl leading-none transition-transform group-open:rotate-45">+</span>
          </summary>
          <p className="max-w-[68ch] whitespace-pre-line pb-5 text-(--lp-muted)">{item.answer}</p>
        </details>
      ))}
    </div>
  );
}

function Contact({ content, event }) {
  const links = [
    [Mail, `mailto:${event.contactEmail}`, event.contactEmail],
    event.contactPhone && [Phone, `tel:${event.contactPhone.replace(/[^\d+]/g, '')}`, event.contactPhone],
  ].filter(Boolean);
  return (
    <div className="space-y-4">
      {content.text && <Prose>{content.text}</Prose>}
      <ul className="space-y-2">
        {links.map(([Icon, href, text]) => (
          <li key={href}>
            <a href={href} className="inline-flex items-center gap-2.5 font-semibold wrap-anywhere underline underline-offset-4">
              <Icon className="size-5 shrink-0" aria-hidden /> {text}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Gallery({ content }) {
  return (
    <ul className="grid grid-cols-2 gap-3 @4xl:grid-cols-3">
      {content.items.filter((item) => item.image).map((item, index) => (
        <li key={index}>
          <figure>
            <Picture src={item.image} alt={item.caption} className="aspect-4/3 w-full" />
            {item.caption && <figcaption className="mt-1.5 text-sm text-(--lp-muted)">{item.caption}</figcaption>}
          </figure>
        </li>
      ))}
    </ul>
  );
}

function PromoVideo({ content, title }) {
  return (
    <iframe
      src={getEmbedUrl(content.url)}
      title={title || 'Event video'}
      loading="lazy"
      allow="fullscreen; encrypted-media; picture-in-picture"
      className="aspect-video w-full rounded-(--lp-radius)"
    />
  );
}

const CustomText = ({ content }) => <TextAndImage body={content.body} image={content.image} />;

const hasItems = (content) => content.items.length > 0;

// `isFilled` tells whether there is anything to show. Visitors never see an empty section.
export const SECTIONS = {
  about: { Component: About, isFilled: () => true },
  highlights: { Component: Highlights, isFilled: hasItems },
  schedule: { Component: Schedule, isFilled: hasItems },
  speakers: { Component: Speakers, isFilled: hasItems },
  sponsors: { Component: Sponsors, isFilled: hasItems },
  venue: {
    Component: Venue,
    isFilled: (content, event) => Boolean(content.address || content.directions || content.image || event.venue),
  },
  faqs: { Component: Faqs, isFilled: hasItems },
  contact: { Component: Contact, isFilled: () => true },
  gallery: { Component: Gallery, isFilled: (content) => content.items.some((item) => item.image) },
  video: { Component: PromoVideo, isFilled: (content) => Boolean(getEmbedUrl(content.url)) },
  text: { Component: CustomText, isFilled: (content) => Boolean(content.body || content.image) },
};
