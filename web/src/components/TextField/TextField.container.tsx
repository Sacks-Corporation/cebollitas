import { useId } from 'react'
import type { UseFormRegisterReturn } from 'react-hook-form'

import { TextField } from './TextField'

export type TextFieldContainerProps = {
  label: string
  /** Result of react-hook-form's `register(name)`. */
  field: UseFormRegisterReturn
  error?: string
  multiline?: boolean
  /** Text shown in the bottom-right corner, e.g. "12/1000". */
  counter?: string
  /** Changes on every failed submit (`formState.submitCount`) to replay the shake. */
  shakeKey?: number
}

export function TextFieldContainer({ multiline = false, shakeKey = 0, ...props }: TextFieldContainerProps) {
  const id = useId()
  return <TextField id={id} multiline={multiline} shakeKey={shakeKey} {...props} />
}
