import { useId, useState } from 'react'

import { DestinationsField, type DestinationRow } from './DestinationsField'

export type DestinationsFieldContainerProps = {
  rows: DestinationRow[]
  max: number
  shakeKey: number
  /** Appends an empty row; react-hook-form focuses it. */
  onAdd: () => void
  onRemove: (index: number) => void
}

export function DestinationsFieldContainer({ rows, max, shakeKey, onAdd, onRemove }: DestinationsFieldContainerProps) {
  const labelId = useId()
  // Only the row added by the user fades in, not the ones loaded with the form.
  const [addedIndex, setAddedIndex] = useState<number | null>(null)

  return (
    <DestinationsField
      labelId={labelId}
      rows={rows}
      canAdd={rows.length < max}
      canRemove={rows.length > 1}
      addedIndex={addedIndex}
      shakeKey={shakeKey}
      onAdd={() => {
        setAddedIndex(rows.length)
        onAdd()
      }}
      onRemove={(index) => {
        setAddedIndex(null)
        onRemove(index)
      }}
    />
  )
}
