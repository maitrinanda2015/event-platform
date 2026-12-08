import { useState } from 'react';

/**
 * Errors for a form. Nothing is shown until the first attempt to save. After that the errors
 * follow the draft, so a message disappears as soon as its field is fixed.
 */
export function useValidation(draft, validate) {
  const [isActive, setIsActive] = useState(false);
  // Answers from the API only describe the draft that was sent, so they expire on the next edit.
  const [server, setServer] = useState({ draft: null, fields: {} });

  return {
    errors: { ...(isActive && validate(draft)), ...(server.draft === draft && server.fields) },
    /** Shows any errors and tells whether the draft may be sent. */
    check: () => {
      setIsActive(true);
      return Object.keys(validate(draft)).length === 0;
    },
    showServerErrors: (fields = {}) => setServer({ draft, fields }),
    reset: () => setIsActive(false),
  };
}
