import { Link } from 'react-router-dom'
import { cx } from '../../lib/utils'

const VARIANTS = {
  default: 'btn',
  primary: 'btn btn-primary',
  accent: 'btn btn-accent',
  danger: 'btn btn-danger',
  success: 'btn btn-success',
  ghost: 'btn btn-ghost',
  light: 'btn btn-outline-light',
  link: 'btn-link',
}

const SIZES = { sm: 'btn-sm', md: '', lg: 'btn-lg' }

/**
 * Unified action element. Renders a <button>, a router <Link> (to) or an
 * anchor (href) so navigation and actions look identical everywhere.
 */
export default function Button({
  variant = 'default',
  size = 'md',
  icon: Icon,
  iconRight: IconRight,
  block = false,
  to,
  href,
  className,
  children,
  type = 'button',
  ...rest
}) {
  const classes = cx(
    VARIANTS[variant] || VARIANTS.default,
    SIZES[size],
    block && 'btn-block',
    !children && 'btn-icon',
    className,
  )

  const content = (
    <>
      {Icon && <Icon aria-hidden="true" />}
      {children}
      {IconRight && <IconRight aria-hidden="true" />}
    </>
  )

  if (to) {
    return (
      <Link to={to} className={classes} {...rest}>
        {content}
      </Link>
    )
  }
  if (href) {
    return (
      <a href={href} className={classes} {...rest}>
        {content}
      </a>
    )
  }
  return (
    <button type={type} className={classes} {...rest}>
      {content}
    </button>
  )
}
