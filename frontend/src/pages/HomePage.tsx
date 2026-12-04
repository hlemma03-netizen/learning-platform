import { useEffect } from 'react'
import { Link } from 'react-router'
import {
  ArrowRight,
  BookOpenText,
  ChartNoAxesColumnIncreasing,
  ClipboardCheck,
  GraduationCap,
  Library,
  MessagesSquare,
  Presentation,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react'

import { ActionLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EnglishSkillIcon } from '@/components/learning/EnglishSkillIcon'
import { getDashboardPath } from '@/features/auth/dashboard'
import { useAuth } from '@/features/auth/session'
import { CEFR_LEVELS, ENGLISH_CATEGORIES } from '@/features/courses/englishCourseMeta'

const catalogPath = '/app/student/catalog'

const skillAreas = [
  'Speaking',
  'Listening',
  'Grammar',
  'Vocabulary',
  'Reading',
  'Writing',
] as const

const audiences: { title: string; description: string; icon: LucideIcon }[] = [
  {
    title: 'Students',
    description:
      'Follow structured English courses, practise each skill, and see what you have completed.',
    icon: GraduationCap,
  },
  {
    title: 'Teachers',
    description:
      'Build courses with lessons and quizzes, and support learners at every level.',
    icon: Presentation,
  },
  {
    title: 'Administrators',
    description:
      'Keep the course catalog and accounts organised for a focused learning community.',
    icon: ShieldCheck,
  },
]

const steps: { title: string; description: string; icon: LucideIcon }[] = [
  {
    title: 'Choose a course',
    description:
      'Browse the catalog and pick a course that matches your level and goal.',
    icon: Library,
  },
  {
    title: 'Learn in lessons',
    description:
      'Read, listen, and practise new language one lesson at a time.',
    icon: BookOpenText,
  },
  {
    title: 'Check your understanding',
    description:
      'Take course quizzes and review your answers to find what to revisit.',
    icon: ClipboardCheck,
  },
  {
    title: 'See your progress',
    description:
      'Return to My Learning to continue with your enrolled courses.',
    icon: ChartNoAxesColumnIncreasing,
  },
]

export function HomePage() {
  const { user } = useAuth()
  const primaryPath = user ? getDashboardPath(user.role) : '/register'
  const secondaryPath = user ? '/app/profile' : '/login'

  useEffect(() => {
    document.title = 'Englishly — Learn English, one lesson at a time'
  }, [])

  return (
    <div className="space-y-14 sm:space-y-16">
      <section className="ui-hero" aria-labelledby="home-heading">
        <div className="ui-hero-grid">
          <div className="lg:col-span-3">
            <p className="ui-eyebrow">Englishly · English learning</p>
            <h1 id="home-heading" className="ui-hero-title">
              Build your confidence in English, one lesson at a time.
            </h1>
            <p className="ui-hero-copy">
              Learn with structured courses that bring speaking, listening, grammar,
              vocabulary, reading, and writing together. Study at your own pace, from
              first steps through advanced practice.
            </p>
            <div className="ui-hero-actions">
              <ActionLink to={primaryPath}>
                {user ? 'Go to your workspace' : 'Start learning English'}
              </ActionLink>
              <ActionLink to={secondaryPath} variant="secondary">
                {user ? 'View profile' : 'Sign in'}
              </ActionLink>
            </div>
            <p className="mt-5 text-sm leading-relaxed text-muted-strong">
              Want to look around first?{' '}
              <Link to={catalogPath} className="ui-link inline-flex items-center gap-1">
                Explore the course catalog
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </p>
          </div>

          <div className="lg:col-span-2">
            <div className="ui-hero-panel">
              <p className="ui-eyebrow">Your learning path</p>
              <h2 className="mt-2 text-lg font-semibold leading-snug tracking-tight text-ink">
                From first words to confident conversations
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-strong">
                Courses are organised by level and skill, so you always know what to
                practise next.
              </p>
              <p className="mt-4 text-xs font-medium uppercase tracking-wide text-muted-strong">
                CEFR levels
              </p>
              <div className="ui-level-track mt-2">
                {CEFR_LEVELS.map((level) => (
                  <span key={level} className="ui-badge-soft">
                    {level}
                  </span>
                ))}
              </div>
              <ul className="mt-5 space-y-3 border-t border-brand-100 pt-5">
                {[
                  { label: 'Structured lessons', icon: Library },
                  { label: 'Speaking practice', icon: MessagesSquare },
                  { label: 'Quizzes and review', icon: ClipboardCheck },
                ].map(({ label, icon: Icon }) => (
                  <li key={label} className="flex items-center gap-3 text-sm text-ink">
                    <span className="ui-step-icon">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    {label}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="skills-heading" className="ui-section">
        <p className="ui-eyebrow">What you learn</p>
        <h2 id="skills-heading" className="ui-section-heading">
          Practise every part of English
        </h2>
        <p className="ui-section-description">
          Each course combines reading, listening, speaking, and writing practice with
          clear explanations of grammar and vocabulary.
        </p>
        <ul className="ui-skill-grid mt-6">
          {skillAreas.map((skill) => (
            <li key={skill} className="ui-skill-chip">
              <span className="ui-skill-chip-icon">
                <EnglishSkillIcon skill={skill} className="h-4 w-4" />
              </span>
              {skill}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="audiences-heading" className="ui-section">
        <p className="ui-eyebrow">Who it is for</p>
        <h2 id="audiences-heading" className="ui-section-heading">
          A focused workspace for every role
        </h2>
        <p className="ui-section-description">
          Englishly gives learners a clear place to study, teachers a place to build
          lessons, and administrators a place to keep everything running.
        </p>
        <div className="ui-card-grid mt-6">
          {audiences.map(({ title, description, icon: Icon }) => (
            <Card key={title} className="flex h-full flex-col gap-3 p-5 sm:p-6">
              <span className="ui-step-icon">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="text-base font-semibold text-ink">{title}</h3>
              <p className="text-sm leading-relaxed text-muted-strong">{description}</p>
            </Card>
          ))}
        </div>
      </section>

      <section aria-labelledby="categories-heading" className="ui-section">
        <p className="ui-eyebrow">Course catalog</p>
        <h2 id="categories-heading" className="ui-section-heading">
          Explore {ENGLISH_CATEGORIES.length} learning areas
        </h2>
        <p className="ui-section-description">
          Start with everyday communication or focus on a specific goal, from grammar
          fundamentals to exam preparation.
        </p>
        <ul className="ui-skill-grid mt-6">
          {ENGLISH_CATEGORIES.map((category) => (
            <li key={category} className="ui-skill-chip">
              <span className="ui-skill-chip-icon">
                <EnglishSkillIcon skill={category} className="h-4 w-4" />
              </span>
              {category}
            </li>
          ))}
        </ul>
        <p className="mt-5 text-sm">
          <Link to={catalogPath} className="ui-link inline-flex items-center gap-1">
            Browse all courses
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </p>
      </section>

      <section aria-labelledby="learning-heading" className="ui-section">
        <p className="ui-eyebrow">How learning works</p>
        <h2 id="learning-heading" className="ui-section-heading">
          A simple routine that builds momentum
        </h2>
        <p className="ui-section-description">
          Choose a course, work through its lessons, practise with quizzes, and return
          to your courses whenever you want to continue.
        </p>
        <ol className="ui-learning-path mt-6">
          {steps.map(({ title, description, icon: Icon }, index) => (
            <li key={title} className="ui-learning-step">
              <span className="ui-step-marker" aria-hidden="true">
                {index + 1}
              </span>
              <span className="ui-step-icon">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="text-sm font-semibold text-ink">{title}</h3>
              <p className="text-sm leading-relaxed text-muted-strong">{description}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}
