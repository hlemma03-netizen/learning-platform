import type {
  ButtonHTMLAttributes,
  ComponentProps,
  ReactNode,
} from 'react'
import { Link } from 'react-router'

import { buttonClasses, type ButtonVariant } from './buttonStyles'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode
  variant?: ButtonVariant
}

export function Button({
  children,
  variant = 'primary',
  className = '',
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button type={type} className={buttonClasses(variant, className)} {...props}>
      {children}
    </button>
  )
}

type ActionLinkProps = Omit<ComponentProps<typeof Link>, 'className'> & {
  children: ReactNode
  variant?: ButtonVariant
  className?: string
}

export function ActionLink({
  children,
  variant = 'primary',
  className = '',
  ...props
}: ActionLinkProps) {
  return (
    <Link className={buttonClasses(variant, className)} {...props}>
      {children}
    </Link>
  )
}
