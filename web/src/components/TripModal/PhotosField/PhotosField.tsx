import type { ChangeEvent } from 'react'
import clsx from 'clsx'
import { ImagePlus, Loader2, Trash2 } from 'lucide-react'

import { es } from '../../../i18n/es'

export type PhotosFieldProps = {
  labelId: string
  tiles: { photo: string; src: string }[]
  canAdd: boolean
  isUploading: boolean
  onFileChange: (event: ChangeEvent<HTMLInputElement>) => void
  onRemove: (photo: string) => void
}

export function PhotosField({ labelId, tiles, canAdd, isUploading, onFileChange, onRemove }: PhotosFieldProps) {
  return (
    <div role="group" aria-labelledby={labelId} className="flex flex-col gap-2.5">
      <span id={labelId} className="text-[13px] font-semibold text-ink-secondary">
        {es.tripPhotos}
      </span>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {tiles.map(({ photo, src }) => (
          <div key={photo} className="relative aspect-[4/3] animate-fade-in-sm overflow-hidden rounded-[18px] border border-app-border">
            <img src={src} alt="" className="h-full w-full object-cover" />
            <button
              type="button"
              aria-label={es.removePhoto}
              title={es.removePhoto}
              onClick={() => onRemove(photo)}
              disabled={isUploading}
              className="absolute right-1.5 top-1.5 grid h-10 w-10 place-items-center rounded-full bg-app-surface/90 text-ink-secondary outline-none transition-colors duration-200 hover:bg-error-bg hover:text-error focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-400 disabled:opacity-60 sm:h-[34px] sm:w-[34px]"
            >
              <Trash2 size={16} aria-hidden="true" />
            </button>
          </div>
        ))}
        {canAdd ? (
          <label
            className={clsx(
              'relative flex aspect-[4/3] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-[18px] border-[1.5px] border-dashed border-app-border-strong bg-app-surface p-2 text-center text-[13px] font-semibold text-primary-700 transition-colors duration-200 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary-400',
              isUploading ? 'cursor-progress' : 'hover:border-primary-400 hover:bg-primary-50',
            )}
          >
            {isUploading ? (
              <span role="status" className="flex flex-col items-center gap-1.5">
                <Loader2 size={20} className="animate-spin" aria-hidden="true" />
                {es.uploadingImage}
              </span>
            ) : (
              <>
                <ImagePlus size={20} aria-hidden="true" />
                {es.addPhoto}
              </>
            )}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              disabled={isUploading}
              onChange={onFileChange}
            />
          </label>
        ) : null}
      </div>
      <p className="pl-1 text-xs text-ink-muted">{es.tripPhotosHint}</p>
    </div>
  )
}
