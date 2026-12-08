import { useOutletContext } from 'react-router';
import { DetailsFields } from '@/components/event/DetailsFields';
import { StepFooter } from '@/components/event/StepFooter';
import { toDetailsBody, toDetailsDraft, validateDetails } from '@/components/event/detailsDraft';
import { useStepForm } from '@/hooks/useStepForm';

export function DetailsStep() {
  const { event } = useOutletContext();
  const { draft, errors, update, footer } = useStepForm({
    event,
    path: 'details',
    toDraft: toDetailsDraft,
    toBody: toDetailsBody,
    validate: validateDetails,
    nextStep: 'page',
  });
  return (
    <>
      <DetailsFields draft={draft} errors={errors} update={update} />
      <StepFooter {...footer} />
    </>
  );
}
