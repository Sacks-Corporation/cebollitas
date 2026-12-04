import { es } from '../../../i18n/es'
import { resolveApiUrl } from '../../../services/api'
import { PhotoGallery } from './PhotoGallery'

export type PhotoGalleryContainerProps = {
  /** Stored photo paths. */
  photos: string[]
  title: string
  activeIndex: number
  onSelect: (index: number) => void
  onExpand: () => void
}

export function PhotoGalleryContainer({ photos, title, activeIndex, onSelect, onExpand }: PhotoGalleryContainerProps) {
  const total = photos.length
  const step = (offset: number) => onSelect((activeIndex + offset + total) % total)

  return (
    <PhotoGallery
      items={photos.map((photo, index) => ({ src: resolveApiUrl(photo), alt: `${title} ${index + 1}` }))}
      activeIndex={activeIndex}
      counterLabel={es.tripPhotoCounter.replace('{current}', String(activeIndex + 1)).replace('{total}', String(total))}
      onPrevious={() => step(-1)}
      onNext={() => step(1)}
      onSelect={onSelect}
      onExpand={onExpand}
    />
  )
}
