import { X } from 'lucide-react';
import { useEffect, useId, useRef } from 'react';
import { Button } from './Button';

/** Built on the native <dialog>, which handles focus, Escape and the backdrop. Mount it to open it. */
export function Dialog({ title, onClose, children, side = false }) {
  const ref = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  const shape = side
    ? 'ml-auto mr-0 h-dvh max-h-none w-full max-w-md'
    : 'm-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-md rounded-xl';

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      className={`${shape} overflow-y-auto bg-white p-0 text-ink`}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onMouseDown={(event) => event.target === ref.current && onClose()}
    >
      <div className="p-5 sm:p-6">
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 id={titleId} className="font-display text-xl font-bold">{title}</h2>
          <Button variant="ghost" size="icon" icon={X} aria-label="Close" onClick={onClose} className="-mr-2 -mt-1" />
        </div>
        {children}
      </div>
    </dialog>
  );
}

export function ConfirmDialog({ title, children, confirmLabel, cancelLabel = 'Go back', danger, loading, onConfirm, onClose }) {
  return (
    <Dialog title={title} onClose={onClose}>
      <div className="text-muted">{children}</div>
      <div className="mt-6 flex flex-wrap justify-end gap-2">
        <Button variant="secondary" onClick={onClose}>{cancelLabel}</Button>
        <Button variant={danger ? 'danger' : 'primary'} loading={loading} onClick={onConfirm}>{confirmLabel}</Button>
      </div>
    </Dialog>
  );
}
