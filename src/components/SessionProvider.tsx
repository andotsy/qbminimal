import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { SessionContext, type SessionStatus } from '@/hooks/useSession'
import { qbitClient } from '@/lib/api'
import { forgetShownSearch } from '@/hooks/useSearchJob'
import { forgetPages } from '@/hooks/useRemembered'
import { forgetPredictions } from '@/lib/predictedChanges'
import { t } from '@/i18n'

// Knows whether the browser holds a qBittorrent session, and signs in and out.
export function SessionProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<SessionStatus>('checking')
  const queryClient = useQueryClient()

  // Forgets everything loaded, so the next sign-in starts clean: after a qBittorrent restart, old
  // log ids and search jobs mean nothing.
  const forgetAll = useCallback(() => {
    queryClient.clear()
    forgetPredictions()
    forgetShownSearch()
    forgetPages()
  }, [queryClient])

  useEffect(() => {
    let active = true
    // An expired session sends the app back to the login form from any request.
    qbitClient.onUnauthorized(() => {
      forgetAll()
      setStatus('signedOut')
    })
    qbitClient.checkSession().then(ok => {
      if (active) setStatus(ok ? 'signedIn' : 'signedOut')
    })
    return () => {
      active = false
      qbitClient.onUnauthorized(null)
    }
  }, [forgetAll])

  const signIn = useCallback(async (username: string, password: string) => {
    if (!(await qbitClient.login(username, password))) throw new Error(t('qBittorrent didn\'t accept that username and password.'))
    setStatus('signedIn')
  }, [])

  const signOut = useCallback(async () => {
    await qbitClient.logout()
    forgetAll()
    setStatus('signedOut')
  }, [forgetAll])

  const value = useMemo(() => ({ status, signIn, signOut }), [status, signIn, signOut])
  return <SessionContext value={value}>{children}</SessionContext>
}

