import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { LogOut, Menu, X } from 'lucide-react'

import { es } from '../../i18n/es'
import { BrandLogo } from '../BrandLogo'
import { DesktopNav, MobileNav } from '../NavMenu'
import { Footer } from '../Footer'
import { ThemeToggle } from '../ThemeToggle'
import { TopProgressBar } from '../TopProgressBar'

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
      className={`${className} items-center justify-center gap-2 rounded-full bg-ink px-4 text-sm font-semibold text-white whitespace-nowrap transition duration-200 hover:-translate-y-px hover:bg-[#33476A] active:scale-[.97] ${focusRing}`}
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
        <div className="relative mx-auto max-w-[1152px]">
          <div className="flex items-center justify-between gap-3 rounded-[26px] border border-app-border-soft bg-white/80 py-2 pl-3.5 pr-2 shadow-[0_10px_30px_rgba(60,90,130,.08)] backdrop-blur-[16px]">
            <Link
              to="/rankings"
              onClick={onCloseMenu}
              className={`group rounded-full py-1 ${focusRing}`}
            >
              <BrandLogo
                size="sm"
                showWordmark
                markClassName="transition-transform duration-500 ease-[cubic-bezier(.3,1.4,.5,1)] group-hover:-rotate-90"
              />
            </Link>

            <DesktopNav />

            <div className="flex items-center gap-2">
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
            <nav className="absolute left-0 right-0 top-[calc(100%+10px)] flex animate-dropdown-pop flex-col gap-1 rounded-[22px] border border-app-border-soft bg-white/90 p-2 shadow-[0_18px_40px_rgba(60,90,130,.16)] backdrop-blur-[16px] lg:hidden">
              <MobileNav onNavigate={onCloseMenu} />
              <LogoutButton onLogout={onLogout} className="mt-1 flex h-11 w-full" />
            </nav>
          ) : null}
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1152px] flex-1 px-4 pb-14 pt-10">{children}</main>

      <Footer
        companyName="Sacks Corporation"
        rightsText={es.footerRights}
        version={version}
        contactEmail="sacks.corp.1@gmail.com"
        contactLabel={es.footerContact}
        githubUrl="https://github.com/Sacks-Lucas/cebollitas"
        githubLabel={es.footerRepo}
        contractUrl="/contrato-cebollitas.pdf"
        contractLabel={es.footerContract}
      />
    </div>
  )
}
