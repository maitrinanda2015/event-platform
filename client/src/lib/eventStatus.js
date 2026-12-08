const BY_STATE = {
  cancelled: ['Cancelled', 'danger'],
  ended: ['Ended', 'neutral'],
  not_published: ['Draft', 'neutral'],
  closed: ['Registration closed', 'warning'],
  deadline_passed: ['Registration closed', 'warning'],
  sold_out: ['Full', 'warning'],
  not_open_yet: ['Opens later', 'success'],
  open: ['Open', 'success'],
};

/** The label and color that sum up an event for its organizer. */
export function getEventStatus(event) {
  const [label, tone] = event.takenDownAt ? ['Taken down', 'danger'] : BY_STATE[event.availability.state];
  return { label, tone };
}

export const publicPath = (event) => `/event/${event.slug}`;
export const publicUrl = (event) => `${window.location.origin}${publicPath(event)}`;
