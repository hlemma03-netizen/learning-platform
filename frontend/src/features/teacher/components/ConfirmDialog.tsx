import { useEffect, useId, useRef } from 'react'

import { Button } from '@/components/ui/Button'

interface ConfirmDialogProps {
  title: string
  message: string
  confirmLabel?: string
  busy?: boolean
  onConfirm: () => void
  onCancel: () => void
}

export function ConfirmDialog({
  title,
  message,
  confirmLabel = 'Delete',
  busy = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const titleId = useId()
  const messageId = useId()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const triggerRef = useRef<HTMLElement | null>(null)
  const dismissedRef = useRef(false)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    triggerRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null

    if (!dialog.open) {
      if (typeof dialog.showModal === 'function') dialog.showModal()
      else dialog.setAttribute('open', '')
    }
    dialog.querySelector<HTMLButtonElement>('[data-dialog-cancel]')?.focus()

    return () => {
      if (dialog.open) {
        if (typeof dialog.close === 'function') dialog.close()
        else dialog.removeAttribute('open')
      }
      triggerRef.current?.focus()
    }
  }, [])

  function dismiss(callback: () => void) {
    if (dismissedRef.current) return
    dismissedRef.current = true

    const dialog = dialogRef.current
    if (dialog?.open) {
      if (typeof dialog.close === 'function') dialog.close()
      else dialog.removeAttribute('open')
    }
    triggerRef.current?.focus()
    callback()
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={messageId}
      className="ui-surface w-full max-w-md p-6 backdrop:bg-ink/40"
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.preventDefault()
          dismiss(onCancel)
        }
      }}
      onCancel={(event) => {
        event.preventDefault()
        dismiss(onCancel)
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) dismiss(onCancel)
      }}
    >
      <h2 id={titleId} className="ui-section-title">
        {title}
      </h2>
      <p id={messageId} className="mt-2 text-sm leading-relaxed text-muted-strong">
        {message}
      </p>
      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button
          data-dialog-cancel
          variant="secondary"
          onClick={() => dismiss(onCancel)}
          disabled={busy}
        >
          Cancel
        </Button>
        <Button variant="danger" onClick={() => dismiss(onConfirm)} disabled={busy}>
          {busy ? 'Working...' : confirmLabel}
        </Button>
      </div>
    </dialog>
  )
}
