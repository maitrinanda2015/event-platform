/** Shows an unpublished event as visitors will see it once it is published and open. */
export const toPreviewEvent = (event) =>
  event.availability.state === 'not_published'
    ? { ...event, availability: { ...event.availability, state: 'open', isOpen: true, message: '' } }
    : event;
