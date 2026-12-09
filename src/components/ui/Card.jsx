import { cx } from '../../lib/utils'

export default function Card({ title, subtitle, icon: Icon, actions, footer, children, className, bodyClassName, noBodyPadding = false }) {
  return (
    <section className={cx('card', className)}>
      {(title || actions) && (
        <header className="card-head">
          <div>
            {title && (
              <h2 className="card-title">
                {Icon && <Icon aria-hidden="true" />}
                {title}
              </h2>
            )}
            {subtitle && <p className="card-sub">{subtitle}</p>}
          </div>
          {actions && <div className="row gap-2">{actions}</div>}
        </header>
      )}
      <div className={cx(!noBodyPadding && 'card-body', bodyClassName)}>{children}</div>
      {footer && <footer className="card-foot">{footer}</footer>}
    </section>
  )
}
