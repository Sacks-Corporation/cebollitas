import { useId, useRef, type ChangeEvent, type PointerEvent, type Ref } from 'react'

import { resolveApiUrl } from '../../../../services/api'
import { ImageField, type ImageFieldShape } from './ImageField'

export type ImageFieldContainerProps = {
  /** Stored image URL (as the API returns it) or ''. */
  imageUrl: string
  /** Preview shape; defaults to the wide 'cover' banner. */
  shape?: ImageFieldShape
  /** CSS object-position, e.g. "50% 20%". */
  position: string
  isUploading: boolean
  error?: string
  /** Changes on every failed submit to replay the shake. */
  shakeKey: number
  /** Ref of the file input shown while there is no image, so react-hook-form can focus it on errors. */
  inputRef: Ref<HTMLInputElement>
  onBlur: () => void
  onFileSelected: (file: File) => void
  onPositionChange: (position: string) => void
  onClear: () => void
}

type DragState = { startX: number; startY: number; posX: number; posY: number; width: number; height: number }

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function parsePosition(value: string | null | undefined): { x: number; y: number } {
  if (!value) return { x: 50, y: 50 }
  const [rawX, rawY] = value.split(' ')
  const x = Number.parseFloat(rawX)
  const y = Number.parseFloat(rawY)
  return { x: Number.isFinite(x) ? x : 50, y: Number.isFinite(y) ? y : 50 }
}

export function ImageFieldContainer({
  imageUrl,
  shape = 'cover',
  position,
  isUploading,
  error,
  shakeKey,
  inputRef,
  onBlur,
  onFileSelected,
  onPositionChange,
  onClear,
}: ImageFieldContainerProps) {
  const id = useId()
  const dragRef = useRef<DragState | null>(null)

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    // Reset so picking the same file again still fires onChange.
    event.target.value = ''
    if (file) {
      onFileSelected(file)
    }
  }

  const handleDragStart = (event: PointerEvent<HTMLDivElement>) => {
    if (isUploading) return
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    const rect = event.currentTarget.getBoundingClientRect()
    const current = parsePosition(position)
    dragRef.current = {
      startX: event.clientX,
      startY: event.clientY,
      posX: current.x,
      posY: current.y,
      width: rect.width,
      height: rect.height,
    }
  }

  const handleDragMove = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    if (!drag) return
    const dx = event.clientX - drag.startX
    const dy = event.clientY - drag.startY
    const nextX = clamp(drag.posX - (dx / drag.width) * 100, 0, 100)
    const nextY = clamp(drag.posY - (dy / drag.height) * 100, 0, 100)
    onPositionChange(`${Math.round(nextX)}% ${Math.round(nextY)}%`)
  }

  const handleDragEnd = (event: PointerEvent<HTMLDivElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    dragRef.current = null
  }

  return (
    <ImageField
      id={id}
      shape={shape}
      src={imageUrl ? resolveApiUrl(imageUrl) : null}
      position={position}
      isUploading={isUploading}
      error={error}
      shakeKey={shakeKey}
      inputRef={inputRef}
      onBlur={onBlur}
      onFileChange={handleFileChange}
      onClear={onClear}
      onDragStart={handleDragStart}
      onDragMove={handleDragMove}
      onDragEnd={handleDragEnd}
    />
  )
}
