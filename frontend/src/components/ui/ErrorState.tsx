import type { ReactNode } from 'react'

interface ErrorStateProps {
  title?: string
  message: string
  action?: ReactNode
}

export function ErrorState({
  title = 'Something went wrong',
  message,
  action,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="rounded-xl border border-danger-border bg-danger-soft p-6"
    >
      <h2 className="text-base font-semibold text-danger">{title}</h2>
      <p className="mt-2 text-sm leading-relaxed text-danger">{message}</p>
      {action ? <div className="mt-4 flex flex-wrap gap-2">{action}</div> : null}
    </div>
  )
}
