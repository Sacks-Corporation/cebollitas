import { GoogleLogin } from '@react-oauth/google'

import { BrandLogo } from '../../components/BrandLogo'
import { Footer } from '../../components/Footer'
import { Spinner } from '../../components/Spinner'
import { es } from '../../i18n/es'

export type LoginPageProps = {
  /** Real Google Identity button when a client id is configured; otherwise a mock (dev) button. */
  showGoogleButton: boolean
  googleButtonWidth: number
  googleButtonTheme: 'outline' | 'filled_black'
  isLoggingIn: boolean
  error: string | null
  onGoogleCredential: (token: string) => void
  onGoogleError: () => void
  onMockLogin: () => void
}

function GoogleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
      <path
        fill="#FFC107"
        d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"
      />
      <path
        fill="#FF3D00"
        d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"
      />
    </svg>
  )
}

function LoggingInLabel() {
  return (
    <>
      <Spinner size={20} label={es.loggingIn} className="text-primary-400" />
      {es.loggingIn}
    </>
  )
}

export function LoginPage({
  showGoogleButton,
  googleButtonWidth,
  googleButtonTheme,
  isLoggingIn,
  error,
  onGoogleCredential,
  onGoogleError,
  onMockLogin,
}: LoginPageProps) {
  return (
    <div className="login-backdrop flex min-h-screen animate-fade-in flex-col text-ink">
      <main className="flex flex-1 items-center justify-center p-4">
        <div className="flex w-full max-w-[400px] animate-modal-in flex-col items-center gap-[26px] rounded-[36px] border border-app-surface bg-app-surface/85 px-8 pb-8 pt-10 text-center shadow-modal backdrop-blur-lg">
          <h1 className="sr-only">{es.loginTitle}</h1>
          <BrandLogo size="lg" markClassName="animate-pop" />

          {showGoogleButton ? (
            <div className="relative flex w-full justify-center">
              <GoogleLogin
                onSuccess={(credentialResponse) => {
                  if (credentialResponse.credential) onGoogleCredential(credentialResponse.credential)
                }}
                onError={onGoogleError}
                theme={googleButtonTheme}
                size="large"
                shape="pill"
                text="signin_with"
                logo_alignment="center"
                locale="es"
                width={googleButtonWidth}
              />
              {isLoggingIn ? (
                <div className="absolute inset-0 flex items-center justify-center gap-3 rounded-full bg-app-surface/90 text-[15px] font-semibold">
                  <LoggingInLabel />
                </div>
              ) : null}
            </div>
          ) : (
            <button
              type="button"
              onClick={onMockLogin}
              disabled={isLoggingIn}
              className="flex h-[52px] w-full items-center justify-center gap-3 rounded-full border-[1.5px] border-app-pill bg-app-surface text-[15px] font-semibold text-ink shadow-card-sm transition-all duration-[250ms] ease-[cubic-bezier(.2,.8,.2,1)] hover:-translate-y-0.5 hover:border-app-field hover:shadow-lift active:scale-[.98] disabled:cursor-wait disabled:hover:translate-y-0"
            >
              {isLoggingIn ? (
                <LoggingInLabel />
              ) : (
                <>
                  <GoogleIcon />
                  {es.loginWithGoogle}
                </>
              )}
            </button>
          )}

          {!showGoogleButton ? <p className="-mt-3 text-xs text-ink-muted">{es.mockLoginHint}</p> : null}
          {error ? (
            <p role="alert" className="-mt-2 w-full rounded-2xl bg-error-bg px-4 py-3 text-sm text-error">
              {error}
            </p>
          ) : null}
        </div>
      </main>
      <Footer variant="minimal" companyName="Sacks Corporation" rightsText={es.footerRights} />
    </div>
  )
}
