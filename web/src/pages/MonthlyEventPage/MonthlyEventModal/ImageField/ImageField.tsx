import type { ChangeEvent, PointerEvent, Ref } from 'react'
import clsx from 'clsx'
import { ImagePlus, Loader2, Move, Trash2 } from 'lucide-react'

import { es } from '../../../../i18n/es'

export type ImageFieldProps = {
  id: string
  src: string | null
  position: string
  isUploading: boolean
  error?: string
  shakeKey: number
  inputRef: Ref<HTMLInputElement>
  onBlur: () => void
  onFileChange: (event: ChangeEvent<HTMLInputElement>) => void
  onClear: () => void
  onDragStart: (event: PointerEvent<HTMLDivElement>) => void
  onDragMove: (event: PointerEvent<HTMLDivElement>) => void
  onDragEnd: (event: PointerEvent<HTMLDivElement>) => void
}

const ACCEPT = 'image/jpeg,image/png,image/webp'

const SMALL_BUTTON =
  'relative inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border-[1.5px] px-4 text-sm font-semibold transition-colors duration-200 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400 disabled:cursor-not-allowed disabled:opacity-60'

/** Dropzone while empty; draggable preview with "Cambiar" / "Quitar" once there is an image. */
export function ImageField({
  id,
  src,
  position,
  isUploading,
  error,
  shakeKey,
  inputRef,
  onBlur,
  onFileChange,
  onClear,
  onDragStart,
  onDragMove,
  onDragEnd,
}: ImageFieldProps) {
  const errorId = `${id}-error`
  const shake = error ? (shakeKey % 2 === 0 ? 'animate-shake-a' : 'animate-shake-b') : ''

  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[13px] font-semibold text-ink-secondary">{es.image}</span>
      <div className={shake}>
        {src ? (
          <div className="flex flex-col gap-2.5">
            <div
              onPointerDown={onDragStart}
              onPointerMove={onDragMove}
              onPointerUp={onDragEnd}
              onPointerCancel={onDragEnd}
              className="group relative h-[180px] w-full cursor-move touch-none select-none overflow-hidden rounded-[20px] border border-app-border"
            >
              <img
                src={src}
                alt={es.monthlyImageAlt}
                draggable={false}
                style={{ objectPosition: position }}
                className="h-full w-full object-cover"
              />
              {isUploading ? (
                <div role="status" className="absolute inset-0 grid place-items-center bg-app-surface/75 text-primary-700">
                  <span className="flex items-center gap-2 text-sm font-semibold">
                    <Loader2 size={18} className="animate-spin" aria-hidden="true" />
                    {es.uploadingImage}
                  </span>
                </div>
              ) : (
                <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-center gap-1 bg-black/40 py-1 text-[11px] font-medium text-white opacity-0 transition-opacity group-hover:opacity-100">
                  <Move size={12} aria-hidden="true" /> {es.imageReposition}
                </div>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <label
                className={clsx(
                  SMALL_BUTTON,
                  'border-app-border-strong bg-app-surface text-ink-secondary',
                  isUploading ? 'cursor-not-allowed opacity-60' : 'hover:bg-app-hover',
                )}
              >
                <ImagePlus size={15} aria-hidden="true" />
                {es.monthlyImageChange}
                <input
                  type="file"
                  accept={ACCEPT}
                  className="sr-only"
                  aria-label={es.changeImage}
                  disabled={isUploading}
                  onChange={onFileChange}
                />
              </label>
              <button
                type="button"
                aria-label={es.removeImage}
                disabled={isUploading}
                onClick={onClear}
                className={clsx(SMALL_BUTTON, 'border-error-border bg-app-surface text-error', !isUploading && 'hover:bg-error-bg')}
              >
                <Trash2 size={15} aria-hidden="true" />
                {es.monthlyImageRemove}
              </button>
            </div>
          </div>
        ) : (
          <label
            className={clsx(
              'relative flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-[20px] border-[1.5px] border-dashed bg-app-surface px-4 py-7 text-center text-sm font-semibold transition-colors duration-200 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary-400',
              error
                ? 'border-error-border text-error'
                : 'border-app-border-strong text-primary-700 hover:border-primary-400 hover:bg-primary-50',
              isUploading && 'cursor-progress',
            )}
          >
            {isUploading ? (
              <span role="status" className="flex flex-col items-center gap-1.5">
                <Loader2 size={22} className="animate-spin" aria-hidden="true" />
                {es.uploadingImage}
              </span>
            ) : (
              <>
                <ImagePlus size={22} aria-hidden="true" />
                <span>{es.uploadImage}</span>
                <span className="text-xs font-normal text-ink-muted">{es.monthlyImageFormats}</span>
              </>
            )}
            <input
              id={id}
              ref={inputRef}
              type="file"
              accept={ACCEPT}
              className="sr-only"
              disabled={isUploading}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? errorId : undefined}
              onChange={onFileChange}
              onBlur={onBlur}
            />
          </label>
        )}
      </div>
      {error ? (
        <p id={errorId} role="alert" className="animate-fade-in-sm pl-4 text-[12.5px] text-error">
          {error}
        </p>
      ) : null}
    </div>
  )
}
