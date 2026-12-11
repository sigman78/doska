import { useEffect, useMemo } from "react"
import { useSearch } from "wouter"
import { apiUrl, useSession } from "@doska/core"
import { DesktopHandoff } from "./desktop-handoff"
import { currentPage } from "@/lib/current-page"
import { ProviderSignIn } from "./provider-sign-in"

interface IProps {
  /** Start the provider sign-in without a click. Off once this page load
   * has had a session: an expiry mid-work waits for the member. */
  auto?: boolean
}

/**
 * The standalone sign-in page, and the server's `mcp({ loginPage: "/sign-in" })`.
 * When an MCP client starts an OAuth flow against a browser with no session, the
 * plugin parks the authorization request in a cookie and sends the browser here
 * with the original query string. Signing in resumes it: we replay the request
 * against the authorize endpoint, which now sees a session and redirects on to
 * the MCP client.
 *
 * The desktop app sends its person here too, with `?desktop=<id>`: once there
 * is a session, by any means, it is handed over and the tab is done.
 *
 * The auth gate also renders it in place of any page a signed-out visitor
 * opens; signing in then returns to that page.
 */
export function SignInPage({ auto = true }: IProps) {
  const search = useSearch()
  const session = useSession()
  const authed = session.data?.authed ?? null

  const onSignInRoute = window.location.pathname === "/sign-in"
  const params = new URLSearchParams(search)
  const pendingOAuth = onSignInRoute && params.has("client_id")
  const desktopId = onSignInRoute ? params.get("desktop") : null
  const ssoError = onSignInRoute ? params.get("error") : null

  const done = useMemo(
    () =>
      desktopId
        ? `/sign-in?desktop=${desktopId}`
        : pendingOAuth
          ? `${apiUrl("/api/auth/mcp/authorize")}?${search}`
          : onSignInRoute
            ? "/"
            : currentPage(),
    [desktopId, pendingOAuth, onSignInRoute, search]
  )

  // Already signed in: carry on to wherever signing in would have led.
  const leave = authed === true && !desktopId && onSignInRoute
  useEffect(() => {
    if (leave) window.location.replace(done)
  }, [leave, done])

  if (desktopId && authed) return <DesktopHandoff id={desktopId} />
  // Unknown yet: wait. Unreachable: offer the button, but start nothing.
  if (leave || (authed === null && !session.isError)) return null

  return (
    <div className="flex min-h-dvh items-center justify-center p-6">
      <div className="flex w-full max-w-sm flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-lg font-medium">Sign in</h1>
          <p className="text-sm text-muted-foreground">
            {desktopId
              ? "The desktop app is asking you to sign in."
              : pendingOAuth
                ? "An app is asking to connect to your boards."
                : "Sign in to sync your boards."}
          </p>
        </div>

        {ssoError && (
          <p className="text-xs text-destructive">
            The identity provider did not sign you in: {ssoError}
          </p>
        )}

        <ProviderSignIn
          callbackURL={done}
          auto={auto && authed === false && !ssoError}
        />
      </div>
    </div>
  )
}
