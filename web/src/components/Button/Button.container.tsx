import type { ComponentPropsWithRef } from 'react'

import { es } from '../../i18n/es'
import { Button, type ButtonVariant } from './Button'

export type ButtonContainerProps = ComponentPropsWithRef<'button'> & {
  variant?: ButtonVariant
  /** Shows a spinner and disables the button. */
  isLoading?: boolean
}

export function ButtonContainer({ variant = 'primary', isLoading = false, type = 'button', ...props }: ButtonContainerProps) {
  return <Button variant={variant} isLoading={isLoading} loadingLabel={es.loading} type={type} {...props} />
}
