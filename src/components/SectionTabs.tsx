import { Link, useLocation } from 'react-router-dom'
import { clsx } from 'clsx'

export function SectionTabs() {
  const { pathname } = useLocation()
  const active = pathname.startsWith('/typing') ? 'typing' : 'vim'

  return (
    <nav className="inline-flex rounded-full border border-zinc-800 bg-zinc-950/80 p-1 text-sm">
      <Link
        className={clsx(
          'rounded-full px-4 py-2 font-semibold transition',
          active === 'vim' ? 'bg-amber-300 text-zinc-950' : 'text-zinc-300 hover:text-zinc-50',
        )}
        to="/vim"
      >
        Vim
      </Link>
      <Link
        className={clsx(
          'rounded-full px-4 py-2 font-semibold transition',
          active === 'typing'
            ? 'bg-sky-300 text-zinc-950'
            : 'text-zinc-300 hover:text-zinc-50',
        )}
        to="/typing"
      >
        Typing
      </Link>
    </nav>
  )
}
