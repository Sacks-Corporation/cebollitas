import type { HTMLAttributes, HTMLInputTypeAttribute } from 'react'
import type { UseFormRegisterReturn } from 'react-hook-form'
import clsx from 'clsx'

export type TextFieldProps = {
  id: string
  label: string
  field: UseFormRegisterReturn
  error?: string
  multiline: boolean
  counter?: string
  helperText?: string
  shakeKey: number
  type?: HTMLInputTypeAttribute
  inputMode?: HTMLAttributes<HTMLInputElement>['inputMode']
  min?: number
  step?: number | string
}

const CONTROL =
  'peer w-full rounded-2xl border-[1.5px] bg-app-surface text-[15px] text-ink outline-none transition-[border-color,box-shadow] duration-200'
const CONTROL_OK =
  'border-app-field focus:border-primary-400 focus:shadow-[0_0_0_4px_rgba(127,174,220,.2)]'
const CONTROL_ERROR =
  'border-error-border focus:border-error-border focus:shadow-[0_0_0_4px_rgba(229,138,155,.18)]'

const LABEL =
  'pointer-events-none absolute left-3 -top-[9px] bg-app-surface px-1.5 text-xs font-semibold transition-all duration-200 ease-[cubic-bezier(.2,.8,.2,1)]'

/**
 * Outlined field with a floating label. The label floats while the control is
 * focused or has a value (`placeholder-shown` with a single-space placeholder),
 * so it works with uncontrolled react-hook-form inputs and edit-mode defaults.
 */
export function TextField({ id, label, field, error, multiline, counter, helperText, shakeKey, type, inputMode, min, step }: TextFieldProps) {
  const errorId = `${id}-error`
  const helperId = `${id}-helper`
  const describedBy = clsx(error && errorId, helperText && helperId) || undefined
  const shake = error ? (shakeKey % 2 === 0 ? 'animate-shake-a' : 'animate-shake-b') : ''

  const controlProps = {
    id,
    ...field,
    placeholder: ' ',
    'aria-invalid': error ? true : undefined,
    'aria-describedby': describedBy,
  }

  const labelTone = error
    ? 'text-error peer-focus:text-error'
    : 'text-ink-disabled peer-focus:text-primary-500'
  const labelRest = clsx(
    'peer-placeholder-shown:font-normal peer-placeholder-shown:text-[15px] peer-focus:-top-[9px] peer-focus:text-xs peer-focus:font-semibold',
    multiline ? 'peer-placeholder-shown:top-4' : 'peer-placeholder-shown:top-[17px]',
  )

  return (
    <div className="flex flex-col gap-1.5">
      <div className={clsx('relative', shake)}>
        {multiline ? (
          <textarea
            {...controlProps}
            rows={4}
            className={clsx(CONTROL, error ? CONTROL_ERROR : CONTROL_OK, 'min-h-[120px] resize-y p-4 pb-8 leading-normal')}
          />
        ) : (
          <input
            {...controlProps}
            type={type}
            inputMode={inputMode}
            min={min}
            step={step}
            className={clsx(CONTROL, error ? CONTROL_ERROR : CONTROL_OK, 'h-14 px-4')}
          />
        )}
        <label htmlFor={id} className={clsx(LABEL, labelTone, labelRest)}>
          {label}
        </label>
        {counter ? (
          <span className="pointer-events-none absolute bottom-2.5 right-3.5 text-[11.5px] text-ink-disabled">{counter}</span>
        ) : null}
      </div>
      {error ? (
        <p id={errorId} role="alert" className="animate-fade-in-sm pl-4 text-[12.5px] text-error">
          {error}
        </p>
      ) : null}
      {helperText ? (
        <p id={helperId} className="pl-4 text-[12.5px] text-ink-muted">
          {helperText}
        </p>
      ) : null}
    </div>
  )
}
