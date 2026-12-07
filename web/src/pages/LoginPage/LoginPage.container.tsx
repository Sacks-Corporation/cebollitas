import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { useAuth } from '../../contexts/AuthContext'
import { useTheme } from '../../contexts/ThemeContext'
import { es } from '../../i18n/es'
import { LoginPage } from './LoginPage'

const MOCK_TOKEN = 'mock:sackslm0@gmail.com'
// Card is max 400px wide with 32px horizontal padding; the page has a 16px gutter.
const MAX_BUTTON_WIDTH = 336
const HORIZONTAL_CHROME = 96

function getGoogleButtonWidth() {
  return Math.max(200, Math.min(MAX_BUTTON_WIDTH, window.innerWidth - HORIZONTAL_CHROME))
}

export function LoginPageContainer() {
  const { theme } = useTheme()
  const [error, setError] = useState<string | null>(null)
  const [isLoggingIn, setIsLoggingIn] = useState(false)
  const [googleButtonWidth, setGoogleButtonWidth] = useState(getGoogleButtonWidth)
  const navigate = useNavigate()
  const { loginWithGoogleToken } = useAuth()

  useEffect(() => {
    const onResize = () => setGoogleButtonWidth(getGoogleButtonWidth())
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  const onLogin = async (token: string) => {
    setError(null)
    setIsLoggingIn(true)
    try {
      await loginWithGoogleToken(token)
      navigate('/rankings')
    } catch (err: unknown) {
      setError((err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ?? es.unauthorizedScreen)
    } finally {
      setIsLoggingIn(false)
    }
  }

  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID

  return (
    <LoginPage
      showGoogleButton={Boolean(clientId)}
      googleButtonWidth={googleButtonWidth}
      googleButtonTheme={theme === 'dark' ? 'filled_black' : 'outline'}
      isLoggingIn={isLoggingIn}
      error={error}
      onGoogleCredential={(token) => void onLogin(token)}
      onGoogleError={() => setError(es.unauthorizedScreen)}
      onMockLogin={() => void onLogin(MOCK_TOKEN)}
    />
  )
}
