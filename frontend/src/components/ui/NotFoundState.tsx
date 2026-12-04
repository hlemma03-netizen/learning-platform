import { useEffect } from 'react'
import { Link } from 'react-router'
import { Compass } from 'lucide-react'

import { ActionLink } from '@/components/ui/Button'

export function NotFoundState() {
  useEffect(() => {
    document.title = 'Page not found | Englishly'
  }, [])

  return (
    <div className="mx-auto max-w-lg px-4 py-16 text-center sm:px-6">
      <span className="ui-step-icon mx-auto">
        <Compass className="h-5 w-5" aria-hidden="true" />
      </span>
      <p className="ui-eyebrow mt-5">Englishly</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink">
        Page not found
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-muted-strong">
        That page is not part of your learning space. It may have moved or never
        existed.
      </p>
      <div className="mt-6 flex flex-col items-center gap-4">
        <ActionLink to="/">Go to home</ActionLink>
        <p className="text-sm text-muted-strong">
          Looking for a course?{' '}
          <Link to="/app/student/catalog" className="ui-link">
            Browse the catalog
          </Link>
        </p>
      </div>
    </div>
  )
}
