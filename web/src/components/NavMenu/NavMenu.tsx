import type { Ref } from 'react'
import { NavLink } from 'react-router-dom'
import { ChevronDown } from 'lucide-react'
import clsx from 'clsx'

export type NavLinkView = { to: string; label: string; exact?: boolean }

export type NavItemView =
  | ({ kind: 'link'; key: string } & NavLinkView)
  | { kind: 'group'; key: string; label: string; active: boolean; children: NavLinkView[] }

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400'

const pillBase =
  'flex items-center gap-1 rounded-full px-4 py-2 text-sm font-semibold transition-all duration-[250ms] ease-[cubic-bezier(.2,.8,.2,1)]'
const pillActive = 'bg-white text-ink shadow-[0_2px_10px_rgba(60,90,130,.12)]'
const pillIdle = 'text-ink-label hover:text-ink'

export type DesktopNavProps = {
  items: NavItemView[]
  openKey: string | null
  navRef: Ref<HTMLElement>
  onToggle: (key: string) => void
  onClose: () => void
}

export function DesktopNav({ items, openKey, navRef, onToggle, onClose }: DesktopNavProps) {
  return (
    <nav
      ref={navRef}
      className="hidden items-center gap-0.5 rounded-full bg-app-surface-muted p-1 lg:flex"
    >
      {items.map((item) => {
        if (item.kind === 'link') {
          return (
            <NavLink
              key={item.key}
              to={item.to}
              end={item.exact}
              className={({ isActive }) => clsx(pillBase, focusRing, isActive ? pillActive : pillIdle)}
            >
              {item.label}
            </NavLink>
          )
        }

        const open = openKey === item.key
        return (
          <div key={item.key} className="relative">
            <button
              type="button"
              onClick={() => onToggle(item.key)}
              aria-expanded={open}
              aria-haspopup="true"
              className={clsx(pillBase, focusRing, item.active || open ? pillActive : pillIdle)}
            >
              {item.label}
              <ChevronDown
                size={14}
                aria-hidden="true"
                className={clsx('transition-transform duration-[250ms]', open && 'rotate-180')}
              />
            </button>
            {open ? (
              <div className="absolute left-0 top-[calc(100%+10px)] z-[80] flex min-w-[220px] animate-dropdown-pop flex-col rounded-[20px] border border-app-border-soft bg-white p-1.5 shadow-[0_18px_40px_rgba(60,90,130,.16)]">
                {item.children.map((child) => (
                  <NavLink
                    key={child.to}
                    to={child.to}
                    end={child.exact}
                    onClick={onClose}
                    className={({ isActive }) =>
                      clsx(
                        'flex items-center justify-between gap-3 rounded-[14px] px-3.5 py-2.5 text-sm transition-colors',
                        focusRing,
                        isActive
                          ? 'bg-primary-50 font-semibold text-primary-700'
                          : 'font-medium text-ink hover:bg-app-hover'
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {child.label}
                        {isActive ? (
                          <span aria-hidden="true" className="h-[7px] w-[7px] rounded-full bg-[#6FA3D6]" />
                        ) : null}
                      </>
                    )}
                  </NavLink>
                ))}
              </div>
            ) : null}
          </div>
        )
      })}
    </nav>
  )
}

export type MobileNavProps = {
  items: NavItemView[]
  onNavigate: () => void
}

const mobileLink = ({ isActive }: { isActive: boolean }) =>
  clsx(
    'flex min-h-[44px] items-center justify-between rounded-[14px] px-3.5 text-sm transition-colors',
    focusRing,
    isActive
      ? 'bg-primary-50 font-semibold text-primary-700'
      : 'font-medium text-ink hover:bg-app-hover'
  )

export function MobileNav({ items, onNavigate }: MobileNavProps) {
  return (
    <>
      {items.map((item) =>
        item.kind === 'group' ? (
          <div key={item.key} className="flex flex-col gap-0.5">
            <span className="px-3.5 pb-1 pt-2 text-xs font-semibold uppercase tracking-wide text-ink-muted">
              {item.label}
            </span>
            {item.children.map((child) => (
              <NavLink key={child.to} to={child.to} end={child.exact} onClick={onNavigate} className={mobileLink}>
                {child.label}
              </NavLink>
            ))}
          </div>
        ) : (
          <NavLink key={item.key} to={item.to} end={item.exact} onClick={onNavigate} className={mobileLink}>
            {item.label}
          </NavLink>
        ),
      )}
    </>
  )
}
