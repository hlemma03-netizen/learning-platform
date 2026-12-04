import { useEffect, useId, useRef, useState } from 'react'
import {
  BookOpenCheck,
  BookOpenText,
  ChartNoAxesColumnIncreasing,
  LayoutDashboard,
  Library,
  Menu,
  UserRound,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router'

import { Button } from '@/components/ui/Button'
import { useAuth } from '@/features/auth/session'
import type { UserRole } from '@/features/auth/types'

interface NavItem {
  to: string
  label: string
  caption?: string
  visualLabel?: string
  icon: LucideIcon
  roles?: UserRole[]
}

const navItems: NavItem[] = [
  {
    to: '/app/dashboard',
    label: 'Dashboard',
    caption: 'Your learning overview',
    icon: LayoutDashboard,
  },
  {
    to: '/app/student/catalog',
    label: 'Course Catalog',
    visualLabel: 'Explore Courses',
    caption: 'Lessons, quizzes & progress',
    icon: Library,
    roles: ['student'],
  },
  {
    to: '/app/student/my-learning',
    label: 'My Learning',
    caption: 'Courses you are taking',
    icon: BookOpenCheck,
    roles: ['student'],
  },
  {
    to: '/app/teacher/courses',
    label: 'My Courses',
    caption: 'Lessons and quizzes you teach',
    icon: Library,
    roles: ['teacher'],
  },
  {
    to: '/app/admin',
    label: 'Admin Dashboard',
    caption: 'Platform overview',
    icon: LayoutDashboard,
    roles: ['admin'],
  },
  {
    to: '/app/admin/users',
    label: 'User Management',
    caption: 'Learners and staff',
    icon: Users,
    roles: ['admin'],
  },
  {
    to: '/app/admin/courses',
    label: 'Course Management',
    caption: 'Catalog and publishing',
    icon: BookOpenText,
    roles: ['admin'],
  },
  {
    to: '/app/admin/activity',
    label: 'Activity',
    caption: 'Recent learning activity',
    icon: ChartNoAxesColumnIncreasing,
    roles: ['admin'],
  },
  {
    to: '/app/profile',
    label: 'Profile',
    caption: 'Your account details',
    icon: UserRound,
  },
]

const pageLabels: Record<string, string> = {
  '/app/dashboard': 'Dashboard',
  '/app/profile': 'Profile',
  '/app/student/catalog': 'Course Catalog',
  '/app/student/my-learning': 'My Learning',
  '/app/teacher/courses': 'My Courses',
  '/app/admin': 'Admin Dashboard',
  '/app/admin/users': 'User Management',
  '/app/admin/courses': 'Course Management',
  '/app/admin/activity': 'Activity',
}

function getVisibleNavItems(role: UserRole | undefined) {
  return navItems.filter((item) => !item.roles || (role && item.roles.includes(role)))
}

function getWorkspaceLabel(role: UserRole | undefined) {
  if (role === 'student') return 'Student learning'
  if (role === 'teacher') return 'Teacher workspace'
  if (role === 'admin') return 'Administration'
  return 'Learning workspace'
}

function getPageLabel(pathname: string) {
  const exact = pageLabels[pathname]
  if (exact) return exact

  const segments = pathname.split('/').filter(Boolean).slice(1)
  if (segments.length === 0) return 'Dashboard'

  const last = segments[segments.length - 1]
  const looksLikeId = /^[0-9a-f-]{8,}$/i.test(last)
  const label = looksLikeId && segments.length > 1 ? segments[segments.length - 2] : last
  return label.replace(/-/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())
}

export function AppShell() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [isSigningOut, setIsSigningOut] = useState(false)
  const visibleItems = getVisibleNavItems(user?.role)
  const drawerTitleId = useId()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!mobileOpen) return
    const dialog = dialogRef.current
    if (!dialog) return
    const menuButton = menuButtonRef.current

    if (!dialog.open) {
      if (typeof dialog.showModal === 'function') dialog.showModal()
      else dialog.setAttribute('open', '')
    }
    dialog.querySelector<HTMLElement>('[data-dialog-close]')?.focus()

    return () => {
      if (dialog.open) {
        if (typeof dialog.close === 'function') dialog.close()
        else dialog.removeAttribute('open')
      }
      menuButton?.focus()
    }
  }, [mobileOpen])

  async function handleSignOut() {
    if (isSigningOut) return
    setIsSigningOut(true)
    try {
      await logout()
    } finally {
      setIsSigningOut(false)
      navigate('/login', { replace: true })
    }
  }

  function closeMobileNav() {
    setMobileOpen(false)
  }

  const renderNav = (onNavigate?: () => void, label = 'Application') => (
    <nav aria-label={label} className="flex flex-1 flex-col gap-1 overflow-y-auto p-4">
      {visibleItems.map((item) => {
        const Icon = item.icon
        return (
          <NavLink
            key={item.to}
            to={item.to}
            aria-label={item.label}
            onClick={onNavigate}
            className={({ isActive }) =>
              `ui-nav-link ${isActive ? 'ui-nav-link-active' : 'ui-nav-link-inactive'}`
            }
            end={item.to === '/app/admin'}
          >
            {({ isActive }) => (
              <>
                <span className="flex items-center gap-3">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${isActive ? 'text-primary' : 'text-muted'}`}
                    aria-hidden="true"
                  />
                  <span>{item.visualLabel ?? item.label}</span>
                </span>
                {item.caption ? (
                  <span
                    className={`ui-nav-caption pl-7 ${
                      isActive ? 'text-nav-active-text' : 'text-muted-strong'
                    }`}
                    aria-hidden="true"
                  >
                    {item.caption}
                  </span>
                ) : null}
              </>
            )}
          </NavLink>
        )
      })}
    </nav>
  )

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <a href="#main-content" className="ui-skip-link">
        Skip to content
      </a>
      <div className="lg:flex">
        <aside className="hidden w-64 shrink-0 border-r border-border bg-surface lg:fixed lg:inset-y-0 lg:flex lg:flex-col">
          <div className="border-b border-border px-5 py-5">
            <div className="flex items-center gap-3">
              <span className="ui-brand-mark">
                <BookOpenCheck className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="flex flex-col">
                <span className="ui-wordmark">Englishly</span>
                <span className="mt-0.5 text-xs text-muted-strong">
                  {getWorkspaceLabel(user?.role)}
                </span>
              </span>
            </div>
          </div>
          {renderNav()}
        </aside>

        {mobileOpen ? (
          <dialog
            id="mobile-navigation"
            ref={dialogRef}
            aria-labelledby={drawerTitleId}
            className="m-0 h-full w-72 max-w-[85vw] bg-surface p-0 text-ink backdrop:bg-brand-900/40"
            onKeyDown={(event) => {
              if (event.key === 'Escape') {
                event.preventDefault()
                closeMobileNav()
              }
            }}
            onCancel={(event) => {
              event.preventDefault()
              closeMobileNav()
            }}
            onClick={(event) => {
              if (event.target === dialogRef.current) closeMobileNav()
            }}
          >
            <div className="flex h-full flex-col">
              <div className="flex items-center justify-between border-b border-border px-4 py-4">
                <div className="flex items-center gap-2">
                  <span className="ui-brand-mark h-8 w-8 rounded-lg">
                    <BookOpenCheck className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <h2 id={drawerTitleId} className="font-semibold">
                    Navigation
                  </h2>
                </div>
                <button
                  type="button"
                  data-dialog-close
                  className="rounded-md p-2 text-muted-strong hover:bg-brand-50"
                  aria-label="Close menu"
                  onClick={closeMobileNav}
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              {renderNav(closeMobileNav, 'Mobile application')}
            </div>
          </dialog>
        ) : null}

        <div className="min-w-0 flex-1 lg:pl-64">
          <header className="sticky top-0 z-30 border-b border-border bg-surface/95 backdrop-blur">
            <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6">
              <div className="flex min-w-0 items-center gap-3">
                <button
                  ref={menuButtonRef}
                  type="button"
                  className="rounded-md p-2 text-ink hover:bg-brand-50 lg:hidden"
                  aria-label="Open menu"
                  aria-controls={mobileOpen ? 'mobile-navigation' : undefined}
                  aria-expanded={mobileOpen}
                  onClick={() => setMobileOpen(true)}
                >
                  <Menu className="h-5 w-5" />
                </button>
                <span className="ui-brand-mark h-8 w-8 rounded-lg lg:hidden">
                  <BookOpenCheck className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-ink">
                    {user ? `${user.firstName} ${user.lastName}` : 'Englishly'}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-muted-strong">
                    <span className="font-medium text-primary">Englishly</span> ·{' '}
                    {getPageLabel(location.pathname)}
                    <span className="sr-only">{location.pathname}</span>
                  </p>
                </div>
                {user ? (
                  <span className="ui-badge hidden capitalize sm:inline-flex">
                    {user.role}
                  </span>
                ) : null}
              </div>
              <div className="flex shrink-0 items-center gap-3">
                {user ? (
                  <Button
                    variant="ghost"
                    onClick={handleSignOut}
                    disabled={isSigningOut}
                  >
                    {isSigningOut ? 'Signing out...' : 'Sign out'}
                  </Button>
                ) : null}
              </div>
            </div>
          </header>
          <main id="main-content" className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  )
}
