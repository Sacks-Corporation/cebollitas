import type { ComponentPropsWithRef } from 'react'

import { es } from '../../i18n/es'
import { Button, type ButtonSize, type ButtonVariant } from './Button'

export type ButtonContainerProps = ComponentPropsWithRef<'button'> & {
  variant?: ButtonVariant
  size?: ButtonSize
  /** Shows a spinner and disables the button. */
  isLoading?: boolean
}

export function ButtonContainer({ variant = 'primary', size = 'md', isLoading = false, type = 'button', ...props }: ButtonContainerProps) {
  return <Button variant={variant} size={size} isLoading={isLoading} loadingLabel={es.loading} type={type} {...props} />
}
