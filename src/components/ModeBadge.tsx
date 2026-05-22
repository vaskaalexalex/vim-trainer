import { clsx } from 'clsx'

type ModeBadgeProps = {
  mode: string
}

const modeTone: Record<string, string> = {
  Normal: 'border-emerald-400/40 bg-emerald-400/10 text-emerald-200',
  Insert: 'border-sky-400/40 bg-sky-400/10 text-sky-200',
  Visual: 'border-fuchsia-400/40 bg-fuchsia-400/10 text-fuchsia-200',
  Command: 'border-amber-400/40 bg-amber-400/10 text-amber-200',
}

export function ModeBadge({ mode }: ModeBadgeProps) {
  return (
    <span
      className={clsx(
        'rounded-full border px-3 py-1 font-mono text-xs uppercase tracking-[0.2em]',
        modeTone[mode] ?? 'border-zinc-600 bg-zinc-900 text-zinc-300',
      )}
    >
      {mode}
    </span>
  )
}
