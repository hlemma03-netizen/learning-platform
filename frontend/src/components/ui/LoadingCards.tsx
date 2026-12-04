interface LoadingCardsProps {
  count?: number
  label?: string
  columns?: 1 | 2 | 3
  className?: string
}

const columnClasses: Record<NonNullable<LoadingCardsProps['columns']>, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 sm:grid-cols-2',
  3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
}

export function LoadingCards({
  count = 3,
  label = 'Loading',
  columns = 3,
  className = '',
}: LoadingCardsProps) {
  const cardCount = Number.isFinite(count) ? Math.max(0, Math.floor(count)) : 0

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label}
      className={`grid gap-4 ${columnClasses[columns]} ${className}`.trim()}
    >
      {Array.from({ length: cardCount }, (_, index) => (
        <div key={index} aria-hidden="true" className="ui-surface p-4 sm:p-6">
          <div className="ui-skeleton h-32 rounded-lg sm:h-40" />
          <div className="ui-skeleton mt-4 h-5 w-3/4 rounded" />
          <div className="ui-skeleton mt-2 h-4 w-full rounded" />
          <div className="ui-skeleton mt-2 h-4 w-5/6 rounded" />
        </div>
      ))}
      <span className="sr-only">{label}...</span>
    </div>
  )
}
