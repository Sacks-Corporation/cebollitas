import { useId, type HTMLAttributes, type HTMLInputTypeAttribute } from 'react'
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
  /** Informative text under the field; not a validation message. */
  helperText?: string
  /** Changes on every failed submit (`formState.submitCount`) to replay the shake. */
  shakeKey?: number
  /** Native input attributes, e.g. for a money field: `type="number" inputMode="decimal" min={0} step="0.01"`. Ignored when `multiline`. */
  type?: HTMLInputTypeAttribute
  inputMode?: HTMLAttributes<HTMLInputElement>['inputMode']
  min?: number
  step?: number | string
}

export function TextFieldContainer({ multiline = false, shakeKey = 0, ...props }: TextFieldContainerProps) {
  const id = useId()
  return <TextField id={id} multiline={multiline} shakeKey={shakeKey} {...props} />
}
