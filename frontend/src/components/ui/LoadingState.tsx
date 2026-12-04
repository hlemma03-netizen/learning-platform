interface LoadingStateProps {
  label?: string
}

export function LoadingState({ label = 'Loading' }: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="ui-surface flex items-center gap-3 p-4 text-sm text-muted-strong"
    >
      <span
        aria-hidden="true"
        className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-border border-t-primary"
      />
      <span>{label}...</span>
    </div>
  )
}
