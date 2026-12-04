export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'ui-button-primary',
  secondary: 'ui-button-secondary',
  ghost: 'ui-button-ghost',
  danger: 'ui-button-danger',
}

export function buttonClasses(variant: ButtonVariant, className = '') {
  return `ui-button-base ${variantClasses[variant]} ${className}`.trim()
}
