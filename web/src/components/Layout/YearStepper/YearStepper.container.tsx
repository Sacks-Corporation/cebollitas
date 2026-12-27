import { useState } from 'react'

import { useYear } from '../../../contexts/YearContext'
import { es } from '../../../i18n/es'
import { YearStepper, type YearStepDirection } from './YearStepper'

export function YearStepperContainer() {
  const { selectedYear, setYear, years } = useYear()
  // No direction until the year changes, so the first render does not animate.
  const [shown, setShown] = useState<{ year: number; direction: YearStepDirection | null }>({
    year: selectedYear,
    direction: null,
  })

  // Derived from the years themselves: the year can also change from outside (past-year notice, logout).
  if (shown.year !== selectedYear) {
    setShown({ year: selectedYear, direction: selectedYear > shown.year ? 'next' : 'prev' })
  }

  // `years` is newest first.
  const index = years.indexOf(selectedYear)
  const olderYear = years[index + 1]
  const newerYear = years[index - 1]

  return (
    <YearStepper
      year={selectedYear}
      direction={shown.direction}
      groupLabel={es.yearLabel}
      previousLabel={es.yearStepperPrevious}
      nextLabel={es.yearStepperNext}
      canGoPrevious={olderYear !== undefined}
      canGoNext={newerYear !== undefined}
      onPrevious={() => {
        if (olderYear !== undefined) setYear(olderYear)
      }}
      onNext={() => {
        if (newerYear !== undefined) setYear(newerYear)
      }}
    />
  )
}
