import { useSession } from "@doska/core"
import { useEffect } from "react"

export function AuthGate({ children }: { children: React.ReactNode }) {
  const session = useSession()
  useEffect(() => {
    if (session.data?.authed === false) window.location.reload()
  }, [session.data])
  if (session.isError || !session.data?.authed) {
    return <p>A live Pocket ID session is required. <a href={location.href}>Retry</a></p>
  }
  return children
}
