import { hasSignedIn, useAuthRequired, useSession } from "@doska/core"
import { useState } from "react"
import { isDesktop } from "@/lib/platform"
import { SignInPage } from "./sign-in-page"

/** On the web, a server with ALWAYS_AUTH shows a signed-out visitor only the
 * sign-in page. Unreachable or offline, it lets the local app through. */
export function AuthGate({ children }: { children: React.ReactNode }) {
  const authRequired = useAuthRequired()
  const session = useSession()
  // Whether this page load has had a session. After that, an expired session
  // shows the sign-in page without leaving it: unsaved work stays on screen.
  const [hadSession, setHadSession] = useState(false)
  if (session.data?.authed && !hadSession) setHadSession(true)

  if (isDesktop()) return children

  // A device that signed in before skips the wait
  const loading = authRequired.isLoading || session.isLoading
  if (loading && !hasSignedIn()) return null

  if (authRequired.data === true && session.data?.authed === false) {
    return <SignInPage auto={!hadSession} />
  }

  return children
}
