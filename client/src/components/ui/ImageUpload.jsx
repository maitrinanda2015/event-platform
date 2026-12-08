import { ImagePlus, LoaderCircle, Trash2 } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { MAX_FILE_MB } from '@shared/constants';
import { uploadImage } from '@/lib/api';
import { Button } from './Button';

/** Uploads as soon as a file is chosen and reports the stored path through onChange. */
export function ImageUpload({ label, hint, value, onChange, error, shape = 'h-32 w-full' }) {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const messageId = useId();
  const message = uploadError || error;

  // An upload takes a moment. Calling the newest onChange keeps whatever was typed meanwhile.
  const latestOnChange = useRef(onChange);
  useEffect(() => {
    latestOnChange.current = onChange;
  });

  const handleFile = async (event) => {
    const file = event.target.files[0];
    event.target.value = ''; // Lets the same file be chosen again after an error
    if (!file) return;
    setUploadError('');
    if (file.size > MAX_FILE_MB * 1024 * 1024) {
      setUploadError(`Images must be ${MAX_FILE_MB} MB or smaller`);
      return;
    }
    setIsUploading(true);
    try {
      const url = await uploadImage(file);
      latestOnChange.current(url);
    } catch (failure) {
      setUploadError(failure.message);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div>
      <p className="mb-1.5 text-sm font-semibold">{label}</p>
      <div className={`relative ${shape}`}>
        <label
          className={`flex size-full items-center justify-center overflow-hidden rounded-lg border bg-ground text-sm font-semibold text-brand hover:border-brand has-focus-visible:outline-2 has-focus-visible:outline-brand ${value ? 'border-line' : 'border-dashed border-muted/50'}`}
        >
          {isUploading ? (
            <LoaderCircle className="size-5 animate-spin" aria-label="Uploading" />
          ) : value ? (
            <img src={value} alt="" className="size-full object-contain" />
          ) : (
            <span className="flex items-center gap-2 px-2"><ImagePlus className="size-4" aria-hidden /> Upload</span>
          )}
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            className="sr-only"
            aria-label={`${value ? 'Replace' : 'Upload'}: ${label}`}
            aria-describedby={message ? messageId : undefined}
            onChange={handleFile}
            disabled={isUploading}
          />
        </label>
        {value && !isUploading && (
          <Button
            variant="secondary"
            size="icon"
            icon={Trash2}
            aria-label={`Remove: ${label}`}
            className="absolute right-1.5 top-1.5"
            onClick={() => onChange('')}
          />
        )}
      </div>
      {hint && <p className="mt-1.5 text-sm text-muted">{hint}</p>}
      {message && <p id={messageId} className="mt-1.5 text-sm font-medium text-danger">{message}</p>}
    </div>
  );
}
