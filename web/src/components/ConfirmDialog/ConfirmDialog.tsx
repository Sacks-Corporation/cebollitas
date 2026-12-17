import { Button } from '../Button'
import { Modal } from '../Modal'

export type ConfirmDialogProps = {
  title: string
  message: string
  titleId: string
  messageId: string
  confirmLabel: string
  cancelLabel: string
  pendingLabel?: string
  isPending: boolean
  danger: boolean
  isClosing: boolean
  onConfirm: () => void
  onRequestClose: () => void
}

export function ConfirmDialog({
  title,
  message,
  titleId,
  messageId,
  confirmLabel,
  cancelLabel,
  pendingLabel,
  isPending,
  danger,
  isClosing,
  onConfirm,
  onRequestClose,
}: ConfirmDialogProps) {
  return (
    <Modal
      role="alertdialog"
      labelledBy={titleId}
      describedBy={messageId}
      isClosing={isClosing}
      onRequestClose={onRequestClose}
      closeDisabled={isPending}
      maxWidthClass="max-w-[420px]"
    >
      <div className="flex flex-col gap-4 p-6">
        <h3 id={titleId} className="font-display text-[22px] font-semibold tracking-[-.01em]">
          {title}
        </h3>
        <p id={messageId} className="whitespace-pre-line break-words text-[15px] leading-relaxed text-ink-secondary">
          {message}
        </p>
        <div className="mt-2 flex justify-end gap-2.5">
          <Button variant="secondary" onClick={onRequestClose} disabled={isPending} data-autofocus>
            {cancelLabel}
          </Button>
          <Button
            variant={danger ? 'danger' : 'primary'}
            onClick={onConfirm}
            isLoading={isPending}
            className="min-w-[110px]"
          >
            {isPending && pendingLabel ? pendingLabel : confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  )
}
