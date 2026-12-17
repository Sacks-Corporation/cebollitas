import { useEffect, type MouseEvent } from 'react'

import { es } from '../../../i18n/es'
import { useDialogBehavior } from '../../../hooks/useDialogBehavior'
import { useModalClose } from '../../../hooks/useModalClose'
import { resolveApiUrl } from '../../../services/api'
import { PhotoLightbox } from './PhotoLightbox'

export type PhotoLightboxContainerProps = {
  /** Stored photo paths. */
  photos: string[]
  title: string
  activeIndex: number
  onIndexChange: (index: number) => void
  onClose: () => void
}

/** True when the click landed in the empty space `object-contain` leaves around the picture. */
function isOutsidePicture(img: HTMLImageElement, event: MouseEvent) {
  if (!img.naturalWidth || !img.naturalHeight) {
    return false
  }
  const box = img.getBoundingClientRect()
  const scale = Math.min(box.width / img.naturalWidth, box.height / img.naturalHeight)
  const width = img.naturalWidth * scale
  const height = img.naturalHeight * scale
  const left = box.left + (box.width - width) / 2
  const top = box.top + (box.height - height) / 2
  return event.clientX < left || event.clientX > left + width || event.clientY < top || event.clientY > top + height
}

export function PhotoLightboxContainer({ photos, title, activeIndex, onIndexChange, onClose }: PhotoLightboxContainerProps) {
  const total = photos.length
  const { isClosing, requestClose } = useModalClose(onClose)
  const { panelRef, onPanelKeyDown } = useDialogBehavior({ onRequestClose: requestClose })

  const step = (offset: number) => onIndexChange((activeIndex + offset + total) % total)

  useEffect(() => {
    if (total < 2) {
      return
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') onIndexChange((activeIndex + 1) % total)
      if (event.key === 'ArrowLeft') onIndexChange((activeIndex - 1 + total) % total)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [activeIndex, total, onIndexChange])

  return (
    <PhotoLightbox
      panelRef={panelRef}
      title={title}
      isClosing={isClosing}
      src={resolveApiUrl(photos[activeIndex])}
      alt={`${title} ${activeIndex + 1}`}
      showControls={total > 1}
      counterLabel={es.tripPhotoCounter.replace('{current}', String(activeIndex + 1)).replace('{total}', String(total))}
      onPanelKeyDown={onPanelKeyDown}
      onBackdropClick={(event) => {
        if (event.target === event.currentTarget) requestClose()
      }}
      onImageClick={(event) => {
        if (isOutsidePicture(event.currentTarget, event)) requestClose()
      }}
      onPrevious={() => step(-1)}
      onNext={() => step(1)}
      onClose={requestClose}
    />
  )
}
