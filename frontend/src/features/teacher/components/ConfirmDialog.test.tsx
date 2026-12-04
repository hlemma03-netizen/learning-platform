import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { beforeAll, describe, expect, it, vi } from 'vitest'

import { ConfirmDialog } from '@/features/teacher/components/ConfirmDialog'

beforeAll(() => {
  if (!HTMLDialogElement.prototype.showModal) {
    HTMLDialogElement.prototype.showModal = function showModal() {
      this.setAttribute('open', '')
    }
  }
  if (!HTMLDialogElement.prototype.close) {
    HTMLDialogElement.prototype.close = function close() {
      this.removeAttribute('open')
      this.dispatchEvent(new Event('close'))
    }
  }
})

function Harness({
  onCancel,
  onConfirm,
}: {
  onCancel: () => void
  onConfirm: () => void
}) {
  const [open, setOpen] = useState(false)

  return (
    <div>
      <button type="button" onClick={() => setOpen(true)}>
        Trigger
      </button>
      {open ? (
        <ConfirmDialog
          title="Delete course"
          message="This cannot be undone."
          onCancel={() => {
            setOpen(false)
            onCancel()
          }}
          onConfirm={() => {
            setOpen(false)
            onConfirm()
          }}
        />
      ) : null}
    </div>
  )
}

function renderDialog(onCancel: () => void, onConfirm: () => void) {
  return render(<Harness onCancel={onCancel} onConfirm={onConfirm} />)
}

describe('ConfirmDialog', () => {
  it('uses a native dialog with accessible title and description', async () => {
    const user = userEvent.setup()
    renderDialog(vi.fn(), vi.fn())

    await user.click(screen.getByRole('button', { name: 'Trigger' }))

    const dialog = screen.getByRole('dialog', { name: 'Delete course' })
    expect(dialog).toHaveAttribute('open')
    expect(dialog).toHaveAccessibleDescription('This cannot be undone.')
    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus()
  })

  it('confirms and cancels from the action buttons', async () => {
    const user = userEvent.setup()
    const onConfirm = vi.fn()
    const onCancel = vi.fn()
    renderDialog(onCancel, onConfirm)

    await user.click(screen.getByRole('button', { name: 'Trigger' }))
    await user.click(screen.getByRole('button', { name: 'Delete' }))
    expect(onConfirm).toHaveBeenCalledOnce()

    await user.click(screen.getByRole('button', { name: 'Trigger' }))
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(onCancel).toHaveBeenCalledOnce()
  })

  it('closes on Escape and restores focus to the trigger', async () => {
    const onCancel = vi.fn()
    const user = userEvent.setup()
    renderDialog(onCancel, vi.fn())

    const trigger = screen.getByRole('button', { name: 'Trigger' })
    await user.click(trigger)

    const dialog = screen.getByRole('dialog')
    await user.keyboard('{Escape}')

    expect(onCancel).toHaveBeenCalledOnce()
    expect(dialog).not.toHaveAttribute('open')
    expect(trigger).toHaveFocus()
  })

  it('closes when the backdrop is clicked', async () => {
    const onCancel = vi.fn()
    const user = userEvent.setup()
    renderDialog(onCancel, vi.fn())

    await user.click(screen.getByRole('button', { name: 'Trigger' }))
    const dialog = screen.getByRole('dialog')
    fireEvent.click(dialog)

    expect(onCancel).toHaveBeenCalledOnce()
    expect(dialog).not.toHaveAttribute('open')
  })
})
