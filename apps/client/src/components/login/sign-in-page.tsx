import { DesktopHandoff } from "./desktop-handoff"

export function SignInPage() {
  const id = new URLSearchParams(location.search).get("desktop")
  return id ? <DesktopHandoff id={id} /> : <a href="/">Open Doska</a>
}
