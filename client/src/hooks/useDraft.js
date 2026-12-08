import { useCallback, useEffect, useRef, useState } from 'react';
import { useBlocker } from 'react-router';

/**
 * Local edits that are sent to the server only on save. Knows whether there are unsaved
 * changes and asks before they are lost.
 */
export function useDraft(createInitial) {
  const [draft, setDraft] = useState(createInitial);
  const [saved, setSaved] = useState(() => JSON.stringify(draft));
  const isDirty = JSON.stringify(draft) !== saved;

  // The blocker reads a ref, so markSaved() followed at once by navigate() is not blocked.
  const dirtyRef = useRef(false);
  useEffect(() => {
    dirtyRef.current = isDirty;
  }, [isDirty]);

  const blocker = useBlocker(
    useCallback(({ currentLocation, nextLocation }) => dirtyRef.current && currentLocation.pathname !== nextLocation.pathname, []),
  );

  useEffect(() => {
    if (!isDirty) return undefined;
    const warn = (event) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [isDirty]);

  const markSaved = (value) => {
    dirtyRef.current = false;
    setDraft(value);
    setSaved(JSON.stringify(value));
  };

  return { draft, setDraft, isDirty, markSaved, blocker };
}
