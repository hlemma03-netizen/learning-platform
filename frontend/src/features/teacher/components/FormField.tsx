import {
  cloneElement,
  useId,
  type HTMLAttributes,
  type ReactElement,
} from 'react'

interface FormFieldProps {
  label: string
  htmlFor?: string
  children: ReactElement<HTMLAttributes<HTMLElement>>
  hint?: string
  error?: string
}

export function FormField({ label, htmlFor, children, hint, error }: FormFieldProps) {
  const generatedId = useId()
  const hintId = useId()
  const errorId = useId()
  const childId = children.props.id
  const fieldId = htmlFor ?? childId ?? generatedId
  const describedBy =
    [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(' ') ||
    undefined

  return (
    <div>
      <label htmlFor={fieldId} className="block text-sm font-medium text-ink">
        {label}
      </label>
      <div className="mt-1">
        {cloneElement(children, {
          id: fieldId,
          'aria-invalid': error ? true : undefined,
          'aria-describedby': describedBy,
        })}
      </div>
      {hint ? (
        <p id={hintId} className="mt-1 text-xs text-muted-strong">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} role="alert" className="mt-1 text-sm text-danger">
          {error}
        </p>
      ) : null}
    </div>
  )
}
