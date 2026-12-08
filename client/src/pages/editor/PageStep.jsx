import { useState } from 'react';
import { useOutletContext } from 'react-router';
import { ContentPanel } from '@/components/builder/ContentPanel';
import { DesignPanel } from '@/components/builder/DesignPanel';
import { LivePreview } from '@/components/builder/LivePreview';
import { validateLandingPage } from '@/components/builder/sectionConfig';
import { StepFooter } from '@/components/event/StepFooter';
import { useStepForm } from '@/hooks/useStepForm';
import { Segmented } from '@/components/ui/Segmented';

export function PageStep() {
  const { event } = useOutletContext();
  const [panel, setPanel] = useState('content');
  const [focusedSection, setFocusedSection] = useState(null);
  const { draft, errors, update, footer } = useStepForm({
    event,
    path: 'landing-page',
    toDraft: ({ landingPage }) => landingPage,
    validate: validateLandingPage,
    nextStep: 'form',
  });

  // On a wide screen the preview is always visible. On a narrow one it is a third tab.
  return (
    <>
      <div className="grid gap-6 lg:grid-cols-[23rem_1fr]">
        <div className="min-w-0">
          <div className="mb-4 lg:hidden">
            <Segmented label="Show" options={[['content', 'Content'], ['design', 'Design'], ['preview', 'Preview']]} value={panel} onChange={setPanel} />
          </div>
          <div className="mb-4 max-lg:hidden">
            <Segmented label="Edit" options={[['content', 'Content'], ['design', 'Design']]} value={panel === 'preview' ? 'content' : panel} onChange={setPanel} />
          </div>
          <div className={panel === 'design' ? 'hidden' : panel === 'preview' ? 'max-lg:hidden' : ''}>
            <ContentPanel draft={draft} errors={errors} update={update} onSectionOpen={(id) => setFocusedSection({ id })} />
          </div>
          {panel === 'design' && <DesignPanel draft={draft} update={update} />}
        </div>
        <div className={`h-[75dvh] lg:sticky lg:top-20 lg:h-[calc(100dvh-10.5rem)] ${panel === 'preview' ? '' : 'max-lg:hidden'}`}>
          <LivePreview event={{ ...event, landingPage: draft }} focusedSection={focusedSection} />
        </div>
      </div>
      <StepFooter {...footer} />
    </>
  );
}
