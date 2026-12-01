import { es } from '../../i18n/es'
import { useTheme } from '../../contexts/ThemeContext'
import { ThemeToggle } from './ThemeToggle'

export function ThemeToggleContainer() {
  const { theme, toggleTheme } = useTheme()

  return <ThemeToggle isDark={theme === 'dark'} label={es.toggleTheme} onToggle={toggleTheme} />
}
