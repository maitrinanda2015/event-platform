import { Copy, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { publicPath, publicUrl } from '@/lib/eventStatus';

export function PublicLink({ event }) {
  const url = publicUrl(event);
  const isLive = event.status !== 'draft' && !event.takenDownAt;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success('Link copied');
    } catch {
      toast.error('Your browser blocked copying. Select the link and copy it yourself.');
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <p className="min-w-0 flex-1 basis-60 truncate rounded-lg bg-ground px-3 py-2.5 text-sm font-medium select-all">{url}</p>
      <Button variant="secondary" icon={Copy} onClick={copy}>Copy link</Button>
      {isLive && <Button variant="secondary" icon={ExternalLink} to={publicPath(event)} target="_blank">Open page</Button>}
    </div>
  );
}
