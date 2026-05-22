import type { ReactNode } from 'react'
import { useCallback, useEffect, useState } from 'react'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import { useProgressStore } from '../store/progress'
import { useTypingStore } from '../store/typing'

type AuthGateProps = {
  children: ReactNode
}

export function AuthGate({ children }: AuthGateProps) {
  const [email, setEmail] = useState('vkorman123@gmail.com')
  const [password, setPassword] = useState('')
  const [status, setStatus] = useState<'loading' | 'signed-out' | 'signed-in'>('loading')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const hydrateVim = useProgressStore((state) => state.hydrateFromSupabase)
  const hydrateTyping = useTypingStore((state) => state.hydrateFromSupabase)
  const clearVim = useProgressStore((state) => state.clearLocal)
  const clearTyping = useTypingStore((state) => state.clearLocal)

  const hydrate = useCallback(
    async (userId: string) => {
      setStatus('loading')
      await Promise.all([hydrateVim(userId), hydrateTyping(userId)])
      setStatus('signed-in')
    },
    [hydrateTyping, hydrateVim],
  )

  useEffect(() => {
    if (!supabase) {
      setStatus('signed-out')
      return
    }

    let ignore = false

    supabase.auth.getSession().then(({ data }) => {
      if (ignore) return
      const userId = data.session?.user.id
      if (userId) {
        hydrate(userId).catch((reason: unknown) => {
          setError(reason instanceof Error ? reason.message : 'Failed to load progress.')
          setStatus('signed-out')
        })
      } else {
        setStatus('signed-out')
      }
    })

    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT') {
        clearVim()
        clearTyping()
        setStatus('signed-out')
        return
      }

      if (session?.user.id) {
        hydrate(session.user.id).catch((reason: unknown) => {
          setError(reason instanceof Error ? reason.message : 'Failed to load progress.')
          setStatus('signed-out')
        })
      }
    })

    return () => {
      ignore = true
      data.subscription.unsubscribe()
    }
  }, [clearTyping, clearVim, hydrate])

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!supabase) return

    setIsSubmitting(true)
    setError(null)

    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password })
    if (signInError) {
      setError(signInError.message)
      setIsSubmitting(false)
      return
    }

    setIsSubmitting(false)
  }

  if (status === 'signed-in') return children

  return (
    <main className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top,#27272a_0,#09090b_52%)] px-4 py-8">
      <section className="w-full max-w-md rounded-3xl border border-zinc-800 bg-zinc-950/85 p-6 shadow-2xl shadow-black/30">
        <p className="font-mono text-sm uppercase tracking-[0.3em] text-amber-200">
          Vim trainer
        </p>
        <h1 className="mt-3 text-3xl font-black text-zinc-50">Sign in to sync progress.</h1>
        <p className="mt-3 text-sm text-zinc-400">
          Progress is stored in Supabase and follows this account across devices.
        </p>

        {!isSupabaseConfigured && (
          <div className="mt-5 rounded-2xl border border-red-400/40 bg-red-500/10 p-4 text-sm text-red-100">
            Supabase env vars are missing. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.
          </div>
        )}

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <label className="block text-sm text-zinc-300">
            Email
            <input
              className="mt-2 w-full rounded-2xl border border-zinc-700 bg-zinc-900 px-4 py-3 text-zinc-50 outline-none focus:border-amber-200"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </label>
          <label className="block text-sm text-zinc-300">
            Password
            <input
              className="mt-2 w-full rounded-2xl border border-zinc-700 bg-zinc-900 px-4 py-3 text-zinc-50 outline-none focus:border-amber-200"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>

          {error && (
            <div className="rounded-2xl border border-red-400/40 bg-red-500/10 p-3 text-sm text-red-100">
              {error}
            </div>
          )}

          <button
            className="w-full rounded-full bg-amber-300 px-5 py-3 font-bold text-zinc-950 transition hover:bg-amber-200 disabled:cursor-not-allowed disabled:opacity-60"
            type="submit"
            disabled={!isSupabaseConfigured || isSubmitting || status === 'loading'}
          >
            {status === 'loading' ? 'Loading...' : isSubmitting ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
      </section>
    </main>
  )
}
