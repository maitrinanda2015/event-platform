import { createBrowserRouter, Navigate, Outlet, ScrollRestoration } from 'react-router';
import { PageSkeleton } from '@/components/ui/Feedback';
import { ConfirmationPage } from '@/pages/ConfirmationPage';
import { HomePage } from '@/pages/HomePage';
import { CrashPage, NotFoundPage } from '@/pages/MessagePages';
import { PublicEventPage } from '@/pages/PublicEventPage';

const Root = () => (
  <>
    <Outlet />
    <ScrollRestoration />
  </>
);

/**
 * A page whose code is downloaded when it is first opened. Visitors who only register for
 * an event never download the dashboard and the builders.
 */
const lazyPage = (load, name) => ({ lazy: async () => ({ Component: (await load())[name] }) });

const editorSteps = [
  { index: true, element: <Navigate to="details" replace /> },
  { path: 'details', ...lazyPage(() => import('@/pages/editor/DetailsStep'), 'DetailsStep') },
  { path: 'page', ...lazyPage(() => import('@/pages/editor/PageStep'), 'PageStep') },
  { path: 'form', ...lazyPage(() => import('@/pages/editor/FormStep'), 'FormStep') },
  { path: 'tickets', ...lazyPage(() => import('@/pages/editor/TicketsStep'), 'TicketsStep') },
  { path: 'publish', ...lazyPage(() => import('@/pages/editor/PublishStep'), 'PublishStep') },
];

// AppLayout lets only signed-in organizations through.
const organizationPages = {
  ...lazyPage(() => import('@/components/layout/AppLayout'), 'AppLayout'),
  children: [
    { path: '/dashboard', ...lazyPage(() => import('@/pages/DashboardPage'), 'DashboardPage') },
    { path: '/settings', ...lazyPage(() => import('@/pages/SettingsPage'), 'SettingsPage') },
    { path: '/events', ...lazyPage(() => import('@/pages/EventsPage'), 'EventsPage') },
    { path: '/events/new', ...lazyPage(() => import('@/pages/editor/NewEventPage'), 'NewEventPage') },
    { path: '/events/:eventId', ...lazyPage(() => import('@/pages/EventOverviewPage'), 'EventOverviewPage') },
    { path: '/events/:eventId/participants', ...lazyPage(() => import('@/pages/ParticipantsPage'), 'ParticipantsPage') },
    { path: '/events/:eventId/edit', ...lazyPage(() => import('@/pages/editor/EditorLayout'), 'EditorLayout'), children: editorSteps },
  ],
};

export const router = createBrowserRouter([
  {
    element: <Root />,
    errorElement: <CrashPage />,
    hydrateFallbackElement: <div className="mx-auto max-w-7xl p-6"><PageSkeleton /></div>,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/event/:slug', element: <PublicEventPage /> },
      { path: '/event/:slug/registration/:registrationId', element: <ConfirmationPage /> },
      { path: '/login', ...lazyPage(() => import('@/pages/LoginPage'), 'LoginPage') },
      { path: '/signup', ...lazyPage(() => import('@/pages/SignupPage'), 'SignupPage') },
      organizationPages,
      { path: '/events/:eventId/preview', ...lazyPage(() => import('@/pages/PreviewPage'), 'PreviewPage') },
      { path: '/admin/login', ...lazyPage(() => import('@/pages/admin/AdminLoginPage'), 'AdminLoginPage') },
      { path: '/admin', ...lazyPage(() => import('@/pages/admin/AdminPage'), 'AdminPage') },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
