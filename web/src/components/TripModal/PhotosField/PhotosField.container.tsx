import { useId, type ChangeEvent } from 'react'

import { resolveApiUrl } from '../../../services/api'
import { PhotosField } from './PhotosField'

export type PhotosFieldContainerProps = {
  /** Stored photo paths. */
  photos: string[]
  max: number
  isUploading: boolean
  onAddFile: (file: File) => void
  onRemove: (photo: string) => void
}

export function PhotosFieldContainer({ photos, max, isUploading, onAddFile, onRemove }: PhotosFieldContainerProps) {
  const labelId = useId()

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    // Reset so picking the same file again still fires onChange.
    event.target.value = ''
    if (file && photos.length < max && !isUploading) {
      onAddFile(file)
    }
  }

  return (
    <PhotosField
      labelId={labelId}
      tiles={photos.map((photo) => ({ photo, src: resolveApiUrl(photo) }))}
      canAdd={photos.length < max}
      isUploading={isUploading}
      onFileChange={handleChange}
      onRemove={onRemove}
    />
  )
}
