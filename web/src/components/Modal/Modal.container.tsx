import { useRef, type ReactNode } from 'react'

import { useDialogBehavior } from '../../hooks/useDialogBehavior'
import { Modal } from './Modal'

export type ModalContainerProps = {
  children: ReactNode
  /** Id of the element that titles the dialog. */
  labelledBy: string
  describedBy?: string
  role?: 'dialog' | 'alertdialog'
  isClosing: boolean
  /** Starts the exit animation (see `useModalClose`). */
  onRequestClose: () => void
  /** Blocks every way of closing, e.g. while a save is in flight. */
  closeDisabled?: boolean
  /** Static Tailwind max-width class of the card. */
  maxWidthClass?: string
  /** Static Tailwind animation class of the card entrance. */
  entranceClass?: string
}

export function ModalContainer({
  children,
  labelledBy,
  describedBy,
  role = 'dialog',
  isClosing,
  onRequestClose,
  closeDisabled = false,
  maxWidthClass = 'max-w-[600px]',
  entranceClass = 'animate-modal-card-in',
}: ModalContainerProps) {
  const pressStartedOnBackdrop = useRef(false)
  const { panelRef, onPanelKeyDown } = useDialogBehavior({ onRequestClose, closeDisabled })

  return (
    <Modal
      panelRef={panelRef}
      labelledBy={labelledBy}
      describedBy={describedBy}
      role={role}
      isClosing={isClosing}
      maxWidthClass={maxWidthClass}
      entranceClass={entranceClass}
      onBackdropPointerDown={(event) => {
        pressStartedOnBackdrop.current = event.target === event.currentTarget
      }}
      onBackdropClick={(event) => {
        // Only a press that started on the backdrop too closes it, so selecting
        // text and releasing outside the card keeps the form open.
        if (event.target === event.currentTarget && pressStartedOnBackdrop.current && !closeDisabled) {
          onRequestClose()
        }
        pressStartedOnBackdrop.current = false
      }}
      onPanelKeyDown={onPanelKeyDown}
    >
      {children}
    </Modal>
  )
}
