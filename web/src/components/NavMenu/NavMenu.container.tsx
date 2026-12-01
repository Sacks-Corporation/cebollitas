import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'

import { es } from '../../i18n/es'
import { useAuth } from '../../contexts/AuthContext'
import { NAV, canAccess, isNavGroup } from '../../lib/access'
import type { AppRoute, NavNode } from '../../lib/access'
import { DesktopNav, MobileNav } from './NavMenu'
import type { NavItemView, NavLinkView } from './NavMenu'

// Filters NAV down to the nodes the current user can see. Groups keep only their
// accessible children and are dropped entirely when none remain.
function useVisibleNodes(): NavNode[] {
  const { isAdmin, roles } = useAuth()
  const visible: NavNode[] = []
  for (const node of NAV) {
    if (isNavGroup(node)) {
      const children = node.children.filter((child) => canAccess(child.roles, roles, isAdmin))
      if (children.length > 0) {
        visible.push({ labelKey: node.labelKey, children })
      }
    } else if (canAccess(node.roles, roles, isAdmin)) {
      visible.push(node)
    }
  }
  return visible
}

function toLinkView(route: AppRoute): NavLinkView {
  return { to: route.to, label: es[route.labelKey], exact: route.exact }
}

function useNavItems(): NavItemView[] {
  const nodes = useVisibleNodes()
  const { pathname } = useLocation()

  return nodes.map((node): NavItemView => {
    if (isNavGroup(node)) {
      const active = node.children.some((child) =>
        child.exact ? child.to === pathname : pathname.startsWith(child.to),
      )
      return {
        kind: 'group',
        key: node.labelKey,
        label: es[node.labelKey],
        active,
        children: node.children.map(toLinkView),
      }
    }
    return { kind: 'link', key: node.labelKey, ...toLinkView(node) }
  })
}

export function DesktopNavContainer() {
  const items = useNavItems()
  const { pathname } = useLocation()
  const [openKey, setOpenKey] = useState<string | null>(null)
  const [lastPath, setLastPath] = useState(pathname)
  const navRef = useRef<HTMLElement>(null)

  // Close any open dropdown when the route changes.
  if (lastPath !== pathname) {
    setLastPath(pathname)
    setOpenKey(null)
  }

  useEffect(() => {
    if (openKey === null) {
      return
    }
    const onMouseDown = (event: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenKey(null)
      }
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenKey(null)
      }
    }
    document.addEventListener('mousedown', onMouseDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onMouseDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [openKey])

  return (
    <DesktopNav
      items={items}
      openKey={openKey}
      navRef={navRef}
      onToggle={(key) => setOpenKey((current) => (current === key ? null : key))}
      onClose={() => setOpenKey(null)}
    />
  )
}

export function MobileNavContainer({ onNavigate }: { onNavigate: () => void }) {
  const items = useNavItems()
  return <MobileNav items={items} onNavigate={onNavigate} />
}
