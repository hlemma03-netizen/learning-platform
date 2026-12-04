import { Link, NavLink, Outlet } from 'react-router'
import { BookOpenCheck } from 'lucide-react'

import { getDashboardPath } from '@/features/auth/dashboard'
import { useAuth } from '@/features/auth/session'

const catalogPath = '/app/student/catalog'

export function PublicLayout() {
  const { user } = useAuth()
  const publicLinks = user
    ? [
        { to: '/', label: 'Home' },
        { to: getDashboardPath(user.role), label: 'Dashboard' },
        { to: '/app/profile', label: 'Profile' },
      ]
    : [
        { to: '/', label: 'Home' },
        { to: '/login', label: 'Sign in' },
        { to: '/register', label: 'Start learning' },
      ]

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <a href="#main-content" className="ui-skip-link">
        Skip to content
      </a>
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-4">
          <Link to="/" className="flex items-center gap-3 rounded-xl">
            <span className="ui-brand-mark">
              <BookOpenCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="flex flex-col">
              <span className="ui-wordmark">Englishly</span>
              <span className="hidden text-xs text-muted-strong sm:block">
                Learn English, lesson by lesson
              </span>
            </span>
          </Link>
          <nav aria-label="Public" className="flex flex-wrap items-center gap-1 sm:gap-2">
            {publicLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `rounded-lg border px-3 py-2 text-sm font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                    isActive
                      ? 'border-nav-active-border bg-primary-soft text-nav-active-text'
                      : 'border-transparent bg-transparent text-ink hover:bg-nav-hover'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 sm:py-12">
        <Outlet />
      </main>
      <footer className="border-t border-border bg-surface">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 py-6 text-sm text-muted-strong sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>Englishly — English lessons, practice, and progress in one place.</p>
          <nav aria-label="Footer" className="flex flex-wrap items-center gap-4">
            <Link to={catalogPath} className="ui-link">
              Course catalog
            </Link>
            <Link to="/" className="ui-link">
              Home
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  )
}
