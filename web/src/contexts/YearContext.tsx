import { createContext, useCallback, useContext, useMemo, useState } from 'react'

import { availableYears, currentYear } from '../lib/year'

type YearContextValue = {
  selectedYear: number
  setYear: (year: number) => void
  resetYear: () => void
  /** Newest first. */
  years: number[]
  isPastYear: boolean
}

const YearContext = createContext<YearContextValue | undefined>(undefined)

// sessionStorage on purpose: a new visit always starts in the current year.
const YEAR_KEY = 'year'

function readStoredYear(): number | null {
  const year = Number(sessionStorage.getItem(YEAR_KEY))
  return availableYears(currentYear()).includes(year) ? year : null
}

export function YearProvider({ children }: { children: React.ReactNode }) {
  // null means "follow the current year".
  const [pickedYear, setPickedYear] = useState<number | null>(readStoredYear)
  const current = currentYear()
  const selectedYear = pickedYear ?? current

  const setYear = useCallback((year: number) => {
    if (year === currentYear()) {
      sessionStorage.removeItem(YEAR_KEY)
      setPickedYear(null)
    } else {
      sessionStorage.setItem(YEAR_KEY, String(year))
      setPickedYear(year)
    }
  }, [])

  const resetYear = useCallback(() => {
    sessionStorage.removeItem(YEAR_KEY)
    setPickedYear(null)
  }, [])

  const value = useMemo(
    () => ({
      selectedYear,
      setYear,
      resetYear,
      years: availableYears(current),
      isPastYear: selectedYear < current,
    }),
    [selectedYear, current, setYear, resetYear],
  )

  return <YearContext.Provider value={value}>{children}</YearContext.Provider>
}

export function useYear() {
  const context = useContext(YearContext)
  if (!context) {
    throw new Error('useYear must be used inside YearProvider')
  }
  return context
}
