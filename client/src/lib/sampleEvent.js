// Example content for the template preview on the home page.

const DESIGNS = {
  classic: { primary: '#0b5d51', background: '#ffffff', text: '#14211e', font: 'bricolage', corners: 'soft' },
  split: { primary: '#ea580c', background: '#fffaf5', text: '#1c1917', font: 'lora', corners: 'square' },
  poster: { primary: '#facc15', background: '#12132b', text: '#f4f4fb', font: 'space', corners: 'square' },
};

const base = {
  name: 'Riverside Design Week',
  description: 'Five studios open their doors for one day of talks, demos and hands-on workshops.',
  startsAt: '2027-03-06T04:30:00.000Z',
  endsAt: '2027-03-06T12:30:00.000Z',
  registrationOpensAt: '2027-01-01T04:30:00.000Z',
  registrationClosesAt: '2027-03-05T12:30:00.000Z',
  timezone: 'Asia/Kolkata',
  mode: 'offline',
  venue: 'Riverside Arts Centre, Pune',
  organizerName: 'Riverside Studios',
  organizerDetails: '',
  contactEmail: 'hello@example.com',
  contactPhone: '',
  banner: '',
  logo: '',
  formFields: [
    { id: 'full_name', label: 'Full name', type: 'text', required: true },
    { id: 'email', label: 'Email', type: 'email', required: true },
  ],
  availability: {
    state: 'open',
    isOpen: true,
    seatsLeft: 148,
    tickets: [
      { id: 'general', name: 'General', description: '', seatsLeft: 120 },
      { id: 'student', name: 'Student pass', description: 'Bring your college ID card', seatsLeft: 28 },
    ],
  },
};

const sections = [
  {
    id: 'schedule',
    type: 'schedule',
    title: 'Schedule',
    content: {
      items: [
        { time: '10:00 am', title: 'Doors open', description: 'Tea, coffee and name badges' },
        { time: '11:00 am', title: 'Designing for slow networks', description: 'Talk in the main hall' },
        { time: '2:00 pm', title: 'Screen printing workshop', description: 'Bring a T-shirt' },
      ],
    },
  },
];

export const sampleEvent = (template) => ({
  ...base,
  landingPage: {
    template,
    theme: DESIGNS[template],
    hero: { heading: '', subheading: base.description, buttonLabel: 'Save my seat', image: '' },
    sections,
  },
});
