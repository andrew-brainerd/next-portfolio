'use client';

import { useRef, useState } from 'react';

import { PhotoViewer } from '@/components/keiken/PhotoViewer';
import { addExperiencePhoto, deleteExperiencePhoto, setExperienceCover } from '@/api/keiken';
import type { Experience } from '@/types/keiken';
import { downscaleImage } from '@/utils/image';

const MAX_PHOTOS = 6;

interface PhotoSectionProps {
  experience: Experience;
  onUpdated: (experience: Experience) => void;
}

// Up to 6 photos per experience; the first is the cover (keiken spec FR-13)
export const PhotoSection = ({ experience, onUpdated }: PhotoSectionProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [viewing, setViewing] = useState<number | null>(null);
  const [progress, setProgress] = useState<string | null>(null);
  const [error, setError] = useState('');
  const { photos, experienceGroupId: groupId, experienceId } = experience;
  const room = MAX_PHOTOS - photos.length;

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    setError('');
    const picked = [...files].slice(0, room);
    const skipped = files.length > picked.length;
    try {
      for (const [i, file] of picked.entries()) {
        setProgress(`Uploading ${i + 1} of ${picked.length}…`);
        let image: string;
        try {
          image = await downscaleImage(file);
        } catch {
          setError(`Couldn’t read ${file.name}. Try a JPEG or PNG.`);
          continue;
        }
        const result = await addExperiencePhoto(groupId, experienceId, image);
        if (!result.ok) {
          setError(result.message);
          break;
        }
        onUpdated(result.data);
      }
      if (skipped) setError(`Only ${MAX_PHOTOS} photos fit; the rest were skipped.`);
    } catch {
      setError('The upload didn’t go through. Try again.');
    } finally {
      setProgress(null);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const remove = async (photoId: string) => {
    const result = await deleteExperiencePhoto(groupId, experienceId, photoId);
    if (result.ok) onUpdated(result.data);
    else setError(result.message);
  };

  const makeCover = async (photoId: string) => {
    const result = await setExperienceCover(groupId, experienceId, photoId);
    if (result.ok) onUpdated(result.data);
    else setError(result.message);
  };

  return (
    <section>
      <div className="mb-2 flex items-center justify-between">
        <h4 className="text-xs uppercase tracking-wide text-subtle">Photos</h4>
        {room > 0 && photos.length > 0 && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={!!progress}
            className="cursor-pointer text-sm font-medium text-link hover:underline disabled:cursor-wait disabled:opacity-60"
          >
            {progress ?? '+ Add photos'}
          </button>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={e => upload(e.target.files)}
      />

      {photos.length > 0 ? (
        <ul className="grid grid-cols-3 gap-2">
          {photos.map((photo, index) => (
            <li
              key={photo.photoId}
              className="group relative aspect-square overflow-hidden rounded-lg bg-surface-raised"
            >
              <button type="button" onClick={() => setViewing(index)} className="block h-full w-full cursor-zoom-in">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photo.url}
                  alt={`${experience.title}, photo ${index + 1}`}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </button>
              {index === 0 && (
                <span className="pointer-events-none absolute left-1 top-1 rounded bg-black/60 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-white">
                  Cover
                </span>
              )}
              <div className="absolute inset-x-1 bottom-1 flex justify-end gap-1 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
                {index > 0 && (
                  <button
                    type="button"
                    onClick={() => makeCover(photo.photoId)}
                    className="cursor-pointer rounded bg-black/60 px-1.5 py-0.5 text-[10px] font-semibold text-white hover:bg-black/80"
                  >
                    Cover
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => remove(photo.photoId)}
                  aria-label={`Remove photo ${index + 1}`}
                  className="cursor-pointer rounded bg-black/60 px-1.5 py-0.5 text-[10px] font-semibold text-white hover:bg-black/80"
                >
                  ×
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={!!progress}
          className="w-full cursor-pointer rounded-lg border border-dashed border-line px-4 py-6 text-sm text-muted hover:border-link/60 hover:text-fg"
        >
          {progress ?? 'Add photos from this experience'}
        </button>
      )}
      {error && <p className="mt-2 text-sm text-danger">{error}</p>}

      {viewing !== null && (
        <PhotoViewer
          photos={photos}
          index={Math.min(viewing, photos.length - 1)}
          title={experience.title}
          onIndexChange={setViewing}
          onClose={() => setViewing(null)}
        />
      )}
    </section>
  );
};
