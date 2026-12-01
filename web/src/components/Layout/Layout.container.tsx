import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'

import { APP_VERSION } from '../../lib/version'
import { useAuth } from '../../contexts/AuthContext'
import { Layout } from './Layout'

export function LayoutContainer() {
  const { logout } = useAuth()
  const { pathname } = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [lastPath, setLastPath] = useState(pathname)

  // Close the mobile menu whenever the route changes.
  if (lastPath !== pathname) {
    setLastPath(pathname)
    setMenuOpen(false)
  }

  return (
    <Layout
      menuOpen={menuOpen}
      version={APP_VERSION}
      onToggleMenu={() => setMenuOpen((open) => !open)}
      onCloseMenu={() => setMenuOpen(false)}
      onLogout={() => {
        setMenuOpen(false)
        logout()
      }}
    >
      <Outlet />
    </Layout>
  )
}
