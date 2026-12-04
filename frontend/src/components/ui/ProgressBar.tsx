interface ProgressBarProps {
  value: number
  label?: string
}

export function ProgressBar({ value, label }: ProgressBarProps) {
  const clamped = Number.isFinite(value) ? Math.min(Math.max(value, 0), 100) : 0

  return (
    <div className="w-full">
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={clamped}
        aria-label={label ?? 'Progress'}
        className="ui-progress-track"
      >
        <div
          className="ui-progress-fill transition-[width] duration-300 ease-out"
          style={{ width: `${clamped}%` }}
        />
      </div>
      <p className="mt-1 text-xs font-medium text-muted-strong">
        {Math.round(clamped)}%
      </p>
    </div>
  )
}
