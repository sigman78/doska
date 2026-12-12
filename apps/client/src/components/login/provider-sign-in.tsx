import { Button } from "@doska/ui-kit"
import { useEffect, useState } from "react"
import { ssoSignInUrl, useSsoProviders } from "@doska/core"

// When the last automatic start happened in this tab. A sign-in that comes
// back without a session would otherwise send the tab straight round again.
const AUTO_START_KEY = "doska:sso-auto-start"
const AUTO_START_PAUSE_MS = 60_000

interface IProps {
  /** Where the provider sends the browser back to, signed in. */
  callbackURL: string
  /** Start the sign-in at once when the server offers exactly one provider. */
  auto?: boolean
}

/**
 * Sign-in for a server that offers only its identity provider: password
 * sign-in is switched off on this deployment.
 */
export function ProviderSignIn({ callbackURL, auto = false }: IProps) {
  const { data: providers, isLoading } = useSsoProviders()
  const [phase, setPhase] = useState<"auto" | "idle" | "pending">(() =>
    auto && autoStartAllowed() ? "auto" : "idle"
  )
  const [error, setError] = useState<string | null>(null)

  const only = providers?.length === 1 ? providers[0] : undefined

  useEffect(() => {
    if (phase !== "auto" || !only) return
    sessionStorage.setItem(AUTO_START_KEY, String(Date.now()))
    ssoSignInUrl(only.id, callbackURL)
      .then((url) => window.location.assign(url))
      .catch((e: unknown) => {
        setPhase("idle")
        setError(e instanceof Error ? e.message : "Could not start sign-in")
      })
  }, [phase, only, callbackURL])

  async function start(providerId: string) {
    setPhase("pending")
    setError(null)
    try {
      window.location.assign(await ssoSignInUrl(providerId, callbackURL))
    } catch (e) {
      setPhase("idle")
      setError(e instanceof Error ? e.message : "Could not start sign-in")
    }
  }

  if (isLoading) return null
  if (!providers?.length)
    return (
      <p className="text-sm text-destructive">
        This server offers no way to sign in right now.
      </p>
    )
  if (phase === "auto" && only)
    return (
      <p className="text-sm text-muted-foreground">Opening {only.name}...</p>
    )

  return (
    <div className="flex flex-col gap-2">
      {providers.map((provider) => (
        <Button
          key={provider.id}
          type="button"
          disabled={phase === "pending"}
          onClick={() => start(provider.id)}
        >
          Continue with {provider.name}
        </Button>
      ))}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  )
}

function autoStartAllowed(): boolean {
  try {
    const last = Number(sessionStorage.getItem(AUTO_START_KEY) ?? 0)
    return Date.now() - last >= AUTO_START_PAUSE_MS
  } catch {
    return false
  }
}
