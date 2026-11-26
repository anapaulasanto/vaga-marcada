import { Button } from '@radix-ui/themes'
import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'

export function Action({ to, href, appearance = 'primary', children, ...props }) {
  const className = `vm-action vm-action--${appearance}`

  if (to) {
    return <Button asChild className={className}><Link to={to} {...props}>{children}</Link></Button>
  }

  if (href) {
    return <Button asChild className={className}><a href={href} {...props}>{children}</a></Button>
  }

  return <Button type="button" className={className} {...props}>{children}</Button>
}

export function BackLink({ to, children }) {
  return (
    <Link to={to} className="mb-4 inline-flex min-h-11 items-center gap-2 rounded-lg text-sm font-bold text-pine hover:underline">
      <ArrowLeft size={17} aria-hidden="true" />
      {children}
    </Link>
  )
}

export function PageTitle({ children }) {
  return (
    <h1 tabIndex={-1} className="text-[clamp(1.85rem,6vw,3.25rem)] leading-[1.12] font-extrabold tracking-[-.055em] text-ink">
      {children}
    </h1>
  )
}
