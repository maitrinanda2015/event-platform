import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/Feedback';

export const NotFoundPage = () => (
  <main className="grid min-h-dvh place-items-center">
    <EmptyState title="This page does not exist" action={<Button to="/">Go to the home page</Button>}>
      The link may be wrong, or the page may have moved.
    </EmptyState>
  </main>
);

export const CrashPage = () => (
  <main className="grid min-h-dvh place-items-center">
    <EmptyState title="Something broke on this page" action={<Button onClick={() => window.location.reload()}>Reload the page</Button>}>
      Reloading usually fixes it. Changes you saved are safe.
    </EmptyState>
  </main>
);
