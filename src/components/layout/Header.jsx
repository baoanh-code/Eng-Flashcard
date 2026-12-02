import { Menu, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { CEFR_LEVEL_IDS, DEFAULT_LEVEL_ID } from '../../config/catalog.js'
import { IconButton } from '../ui/IconButton.jsx'
import { MobileNav } from './MobileNav.jsx'
import { PageContainer } from './PageContainer.jsx'

export function Header() {
  const location = useLocation()
  const [open, setOpen] = useState(false)
  const buttonRef = useRef(null)
  const hadOpened = useRef(false)
  const routeLevel = location.pathname.match(/^\/levels\/([^/]+)/)?.[1]?.toLowerCase()
  const queryLevel = new URLSearchParams(location.search).get('level')?.toLowerCase()
  const levelId = CEFR_LEVEL_IDS.includes(routeLevel)
    ? routeLevel
    : CEFR_LEVEL_IDS.includes(queryLevel) ? queryLevel : DEFAULT_LEVEL_ID
  const links = [
    { label: 'Cấp độ', to: '/levels' },
    { label: 'Ôn tập', to: `/levels/${levelId}/review` },
    { label: 'Từ vựng', to: `/vocabulary?level=${levelId}` },
    { label: 'Tiến độ', to: `/levels/${levelId}/progress` },
  ]

  useEffect(() => {
    if (open) hadOpened.current = true
    if (!open && hadOpened.current) buttonRef.current?.focus()
  }, [open])

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <header className="app-header">
      <PageContainer className="header-inner">
        <Link className="brand-link" to="/">
          <span className="brand-mark">EN</span>
          <span>Vocabulary</span>
        </Link>

        <nav className="desktop-nav" aria-label="Điều hướng chính">
          {links.map((link) => (
            <NavLink className="nav-link" key={link.to} to={link.to}>{link.label}</NavLink>
          ))}
        </nav>

        <IconButton
          aria-controls="mobile-navigation"
          aria-expanded={open}
          className="mobile-menu-button"
          label={open ? 'Đóng menu' : 'Mở menu'}
          onClick={() => setOpen((value) => !value)}
          ref={buttonRef}
        >
          {open ? <X aria-hidden="true" size={20} /> : <Menu aria-hidden="true" size={20} />}
        </IconButton>

        {open ? <div id="mobile-navigation"><MobileNav links={links} onNavigate={() => setOpen(false)} /></div> : null}
      </PageContainer>
    </header>
  )
}
