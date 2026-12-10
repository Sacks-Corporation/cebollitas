import { useEffect, useId, useRef, useState, type FormEvent } from 'react'

import { useToast } from '../../../contexts/ToastContext'
import { useUpdateMyProfile } from '../../../hooks/useAuth'
import { useModalClose } from '../../../hooks/useModalClose'
import { es } from '../../../i18n/es'
import { ProfileEditModal } from './ProfileEditModal'

export type ProfileEditModalContainerProps = {
  nickname: string | null
  photoId: string | null
  onClose: () => void
}

export function ProfileEditModalContainer({ nickname, photoId, onClose }: ProfileEditModalContainerProps) {
  const titleId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const { showToast } = useToast()
  const updateProfile = useUpdateMyProfile()
  const { isClosing, requestClose } = useModalClose(onClose)
  const [nicknameValue, setNicknameValue] = useState(nickname ?? '')
  const [photo, setPhoto] = useState<File | undefined>()
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [removePhoto, setRemovePhoto] = useState(false)

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  const handleFileSelected = (file: File) => {
    setPhoto(file)
    setPreviewUrl(URL.createObjectURL(file))
    setRemovePhoto(false)
  }

  const handlePhotoClear = () => {
    setPhoto(undefined)
    setPreviewUrl(null)
    setRemovePhoto(true)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (updateProfile.isPending || isClosing) return

    try {
      await updateProfile.mutateAsync({
        nickname:
          (nicknameValue.trim() || '') === (nickname ?? '') ? undefined : nicknameValue.trim() || null,
        photo,
        removePhoto,
      })
      showToast(es.profileUpdatedSuccess, 'success')
      requestClose()
    } catch {
      showToast(es.profileUpdateError, 'error')
    }
  }

  return (
    <ProfileEditModal
      titleId={titleId}
      nickname={nicknameValue}
      onNicknameChange={setNicknameValue}
      imageUrl={previewUrl ?? (removePhoto ? '' : photoId ?? '')}
      imageInputRef={inputRef}
      isClosing={isClosing}
      isBusy={updateProfile.isPending}
      isSubmitting={updateProfile.isPending}
      onRequestClose={requestClose}
      onSubmit={handleSubmit}
      onImageFile={handleFileSelected}
      onImageClear={handlePhotoClear}
    />
  )
}
