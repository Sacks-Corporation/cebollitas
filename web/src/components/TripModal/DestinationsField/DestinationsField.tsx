import type { UseFormRegisterReturn } from 'react-hook-form'
import clsx from 'clsx'
import { Plus, Trash2 } from 'lucide-react'

import { es } from '../../../i18n/es'
import { Button } from '../../Button'
import { TextField } from '../../TextField'

export type DestinationRow = {
  id: string
  field: UseFormRegisterReturn
  /** Error of this specific destination (required, duplicated or too long). */
  error?: string
}

export type DestinationsFieldProps = {
  labelId: string
  rows: DestinationRow[]
  canAdd: boolean
  canRemove: boolean
  addedIndex: number | null
  shakeKey: number
  onAdd: () => void
  onRemove: (index: number) => void
}

export function DestinationsField({
  labelId,
  rows,
  canAdd,
  canRemove,
  addedIndex,
  shakeKey,
  onAdd,
  onRemove,
}: DestinationsFieldProps) {
  return (
    <div role="group" aria-labelledby={labelId} className="flex flex-col gap-2.5">
      <span id={labelId} className="text-[13px] font-semibold text-ink-secondary">
        {es.destinations}
      </span>
      <ul className="flex flex-col gap-3.5">
        {rows.map((row, index) => (
          <li key={row.id} className={clsx('flex items-start gap-2', index === addedIndex && 'animate-fade-up-sm')}>
            <div className="min-w-0 flex-1">
              <TextField label={es.destination} field={row.field} error={row.error} shakeKey={shakeKey} />
            </div>
            {canRemove ? (
              <button
                type="button"
                aria-label={`${es.removeDestination} ${index + 1}`}
                title={es.removeDestination}
                onClick={() => onRemove(index)}
                className="mt-2 grid h-10 w-10 shrink-0 place-items-center rounded-full text-error outline-none transition-colors duration-200 hover:bg-error-bg focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-400"
              >
                <Trash2 size={17} aria-hidden="true" />
              </button>
            ) : null}
          </li>
        ))}
      </ul>
      {canAdd ? (
        <Button variant="secondary" size="sm" onClick={onAdd} className="gap-1.5 self-start">
          <Plus size={16} strokeWidth={2.2} aria-hidden="true" />
          {es.addDestination}
        </Button>
      ) : null}
      <p className="pl-1 text-xs text-ink-muted">{es.destinationsHint}</p>
    </div>
  )
}
