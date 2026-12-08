import { Monitor, Smartphone } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { LandingPage } from '@/components/landing/LandingPage';
import { Button } from '@/components/ui/Button';
import { toPreviewEvent } from '@/lib/preview';

const DEVICES = { desktop: { width: 1200, icon: Monitor, label: 'Desktop' }, mobile: { width: 390, icon: Smartphone, label: 'Phone' } };

function useWidth(ref) {
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref]);
  return width;
}

/** The real page component, drawn at desktop or phone width and shrunk to fit the pane. */
export function LivePreview({ event, focusedSection }) {
  const [device, setDevice] = useState('desktop');
  const paneRef = useRef(null);
  const paneWidth = useWidth(paneRef);
  const { width } = DEVICES[device];
  const scale = Math.min(1, paneWidth / width);

  // Bring the section being edited into view.
  useEffect(() => {
    const pane = paneRef.current;
    const section = focusedSection && pane.querySelector(`#section-${focusedSection.id}`);
    if (!section) return;
    const offset = section.getBoundingClientRect().top - pane.getBoundingClientRect().top;
    pane.scrollTo({ top: pane.scrollTop + offset, behavior: 'smooth' });
  }, [focusedSection]);

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl border border-line bg-white">
      <div className="flex items-center justify-between border-b border-line px-3 py-1.5">
        <p className="text-sm font-semibold">Live preview</p>
        <div className="flex gap-1">
          {Object.entries(DEVICES).map(([key, { icon, label }]) => (
            <Button key={key} size="icon" icon={icon} variant={device === key ? 'secondary' : 'ghost'} aria-label={label} aria-pressed={device === key} onClick={() => setDevice(key)} />
          ))}
        </div>
      </div>
      <div ref={paneRef} className="min-h-0 flex-1 overflow-y-auto bg-line">
        {paneWidth > 0 && (
          <div className="mx-auto" style={{ width, zoom: scale }}>
            <LandingPage event={toPreviewEvent(event)} isPreview />
          </div>
        )}
      </div>
    </div>
  );
}
