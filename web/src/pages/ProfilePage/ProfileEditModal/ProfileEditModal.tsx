import type { FormEventHandler, Ref } from 'react'
import { X } from 'lucide-react'

import { Button } from '../../../components/Button'
import { Modal } from '../../../components/Modal'
import { es } from '../../../i18n/es'
import { ImageField as ImageFieldContainer } from '../../MonthlyEventPage/MonthlyEventModal/ImageField'

export type ProfileEditModalProps = {
  titleId: string
  nickname: string
  onNicknameChange: (nickname: string) => void
  imageUrl: string
  imageInputRef: Ref<HTMLInputElement>
  isClosing: boolean
  isBusy: boolean
  isSubmitting: boolean
  onRequestClose: () => void
  onSubmit: FormEventHandler<HTMLFormElement>
  onImageFile: (file: File) => void
  onImageClear: () => void
}

export function ProfileEditModal({
  titleId,
  nickname,
  onNicknameChange,
  imageUrl,
  imageInputRef,
  isClosing,
  isBusy,
  isSubmitting,
  onRequestClose,
  onSubmit,
  onImageFile,
  onImageClear,
}: ProfileEditModalProps) {
  return (
    <Modal
      labelledBy={titleId}
      isClosing={isClosing}
      onRequestClose={onRequestClose}
      closeDisabled={isBusy}
      maxWidthClass="max-w-[520px]"
    >
      <form onSubmit={onSubmit} className="flex min-h-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3 px-5 pb-2 pt-[22px] sm:px-6">
          <h3 id={titleId} className="min-w-0 font-display text-2xl font-semibold tracking-[-.01em]">
            {es.profileEdit}
          </h3>
          <button
            type="button"
            aria-label={es.close}
            onClick={onRequestClose}
            disabled={isBusy}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-app-hover text-ink-label outline-none transition-colors hover:bg-app-border-soft focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-400 disabled:opacity-60"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-5 pb-5 pt-4 sm:px-6">
          <label className="flex flex-col gap-1.5 text-[13px] font-semibold text-ink-secondary">
            {es.profileNickname}
            <input
              type="text"
              maxLength={50}
              value={nickname}
              onChange={(event) => onNicknameChange(event.target.value)}
              disabled={isBusy}
              className="min-h-11 rounded-xl border border-app-border-strong bg-app-surface px-3 text-[15px] font-normal text-ink outline-none transition focus:border-primary-400 focus:ring-2 focus:ring-primary-400/20 disabled:opacity-60"
            />
          </label>

          <ImageFieldContainer
            imageUrl={imageUrl}
            shape="circle"
            position="50% 50%"
            isUploading={isBusy}
            shakeKey={0}
            inputRef={imageInputRef}
            onBlur={() => undefined}
            onFileSelected={onImageFile}
            onPositionChange={() => undefined}
            onClear={onImageClear}
          />
        </div>

        <div className="flex justify-end gap-2.5 border-t border-app-border-soft px-5 pb-[22px] pt-4 sm:px-6">
          <Button variant="secondary" onClick={onRequestClose} disabled={isBusy || isClosing}>
            {es.cancel}
          </Button>
          <Button type="submit" isLoading={isSubmitting} disabled={isClosing} className="min-w-[120px] px-6">
            {es.save}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
