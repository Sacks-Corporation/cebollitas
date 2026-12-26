import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { LogOut, Menu, X } from 'lucide-react'

import { es } from '../../i18n/es'
import { BrandLogo } from '../BrandLogo'
import { DesktopNav, MobileNav } from '../NavMenu'
import { Footer } from '../Footer'
import { ThemeToggle } from '../ThemeToggle'
import { TopProgressBar } from '../TopProgressBar'
import { PastYearNotice } from './PastYearNotice'
import { YearStepper } from './YearStepper'

export type LayoutProps = {
  children: ReactNode
  menuOpen: boolean
  version: string
  onToggleMenu: () => void
  onCloseMenu: () => void
  onLogout: () => void
}

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400'

function LogoutButton({ onLogout, className }: { onLogout: () => void; className: string }) {
  return (
    <button
      type="button"
      onClick={onLogout}
      className={`${className} items-center justify-center gap-2 rounded-full bg-ink px-4 text-sm font-semibold text-app-surface whitespace-nowrap transition duration-200 hover:-translate-y-px hover:bg-ink-hover active:scale-[.97] ${focusRing}`}
    >
      <LogOut size={15} aria-hidden="true" />
      {es.logout}
    </button>
  )
}

export function Layout({ children, menuOpen, version, onToggleMenu, onCloseMenu, onLogout }: LayoutProps) {
  return (
    <div className="app-backdrop flex min-h-screen flex-col">
      <TopProgressBar />
      <header className="sticky top-0 z-[70] px-4 pt-4">
        {/* z-10: the menus that open from the bar must stay above PastYearNotice. */}
        <div className="relative z-10 mx-auto max-w-[1152px]">
          <div className="flex items-center justify-between gap-2 rounded-[26px] border border-app-border-soft bg-app-surface/80 py-2 pl-3.5 pr-2 shadow-header backdrop-blur-[16px] sm:gap-3">
            <div className="flex items-center gap-3.5">
              <Link
                to="/rankings"
                onClick={onCloseMenu}
                className={`group rounded-full py-1 ${focusRing}`}
              >
                {/* The wordmark stays readable by screen readers when narrow screens hide it. */}
                <BrandLogo
                  size="sm"
                  showWordmark
                  markClassName="transition-transform duration-500 ease-[cubic-bezier(.3,1.4,.5,1)] group-hover:-rotate-90"
                  wordmarkClassName="max-[440px]:sr-only"
                />
              </Link>
              <YearStepper />
            </div>

            <DesktopNav />

            <div className="flex items-center gap-1 sm:gap-2">
              <ThemeToggle />
              <LogoutButton onLogout={onLogout} className="hidden h-[38px] lg:flex" />
              <button
                type="button"
                aria-label={es.menu}
                aria-expanded={menuOpen}
                onClick={onToggleMenu}
                className={`flex h-10 w-10 items-center justify-center rounded-full text-ink transition-colors hover:bg-app-surface-muted lg:hidden ${focusRing}`}
              >
                {menuOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
              </button>
            </div>
          </div>

          {menuOpen ? (
            <nav className="absolute left-0 right-0 top-[calc(100%+10px)] flex animate-dropdown-pop flex-col gap-1 rounded-[22px] border border-app-border-soft bg-app-surface/90 p-2 shadow-pop backdrop-blur-[16px] lg:hidden">
              <MobileNav onNavigate={onCloseMenu} />
              <LogoutButton onLogout={onLogout} className="mt-1 flex h-11 w-full" />
            </nav>
          ) : null}
        </div>
        <PastYearNotice />
      </header>

      <main className="mx-auto w-full max-w-[1152px] flex-1 px-4 pb-14 pt-10">{children}</main>

      <Footer
        companyName="Sacks Corporation"
        rightsText={es.footerRights}
        version={version}
        contactEmail="sacks.corp.1@gmail.com"
        contactLabel={es.footerContact}
        githubUrl="https://github.com/Sacks-Corporation/cebollitas"
        githubLabel={es.footerRepo}
      />
    </div>
  )
}
