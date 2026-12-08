import { useEffect } from 'react';

export function useTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | Marquee` : 'Marquee';
  }, [title]);
}
