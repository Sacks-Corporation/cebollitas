import { useYear } from '../../../contexts/YearContext'
import { es } from '../../../i18n/es'
import { PastYearNotice } from './PastYearNotice'

export function PastYearNoticeContainer() {
  const { selectedYear, years, setYear, isPastYear } = useYear()

  if (!isPastYear) {
    return null
  }

  return (
    <PastYearNotice
      message={es.pastYearNotice.replace('{year}', String(selectedYear))}
      actionLabel={es.backToYear.replace('{year}', String(years[0]))}
      onBack={() => setYear(years[0])}
    />
  )
}
