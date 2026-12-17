import { useId } from 'react'

import { es } from '../../i18n/es'
import { useModalClose } from '../../hooks/useModalClose'
import { ConfirmDialog } from './ConfirmDialog'

export type ConfirmDialogContainerProps = {
  title: string
  message: string
  confirmLabel?: string
  cancelLabel?: string
  pendingLabel?: string
  isPending?: boolean
  danger?: boolean
  onConfirm: () => void
  onCancel: () => void
}

/**
 * Generic confirmation modal for destructive actions, with a pending spinner
 * while the underlying mutation runs. Cancelling (button, backdrop, Escape)
 * plays the exit animation; the parent unmounts it itself after confirming.
 */
export function ConfirmDialogContainer({
  confirmLabel = es.confirm,
  cancelLabel = es.cancel,
  isPending = false,
  danger = false,
  onCancel,
  ...props
}: ConfirmDialogContainerProps) {
  const titleId = useId()
  const messageId = useId()
  const { isClosing, requestClose } = useModalClose(onCancel)

  return (
    <ConfirmDialog
      {...props}
      titleId={titleId}
      messageId={messageId}
      confirmLabel={confirmLabel}
      cancelLabel={cancelLabel}
      isPending={isPending}
      danger={danger}
      isClosing={isClosing}
      onRequestClose={requestClose}
    />
  )
}
