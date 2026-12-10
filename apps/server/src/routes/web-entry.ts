import { fromNodeHeaders } from "better-auth/node"
import type { FastifyInstance } from "fastify"
import { auth } from "../auth"
import { env } from "../env"

export function registerWebEntry(app: FastifyInstance): void {
  app.get("/internal/web-entry", async (req, reply) => {
    reply.header("Cache-Control", "private, no-store")
    const base = env.baseUrl
    const issuer = env.oidcIssuer
    if (!base || !issuer) return reply.code(503).send("Pocket ID is unavailable")
    const uri = req.headers["x-original-uri"]
    if (typeof uri !== "string" || !uri.startsWith("/") || uri.startsWith("//") || uri.includes("\\")) {
      return reply.code(400).send("Invalid destination")
    }
    const destination = new URL(uri, base)
    if (destination.origin !== base) return reply.code(400).send("Invalid destination")
    const headers = fromNodeHeaders({cookie: req.headers.cookie})
    const session = await auth.api.getSession({ headers, query: {disableCookieCache: true} })
    if (session) {
      if (destination.pathname === "/sign-in" && !destination.searchParams.has("desktop")) {
        return reply.redirect(destination.searchParams.has("client_id")
          ? "/api/auth/mcp/authorize" + destination.search : "/")
      }
      return reply.header("X-Accel-Redirect", "/_doska_shell").send()
    }
    const start = await auth.handler(new Request(base + "/api/auth/sign-in/oauth2", {
      method: "POST",
      headers: {"Content-Type": "application/json", Origin: base, "X-Forwarded-For": req.ip},
      body: JSON.stringify({providerId: "oidc", callbackURL: destination.href,
        errorCallbackURL: base + "/oidc-error", disableRedirect: true}),
    }))
    if (!start.ok) return reply.code(503).send("Could not start Pocket ID sign-in")
    const {url} = await start.json() as {url: string}
    if (new URL(url).origin !== new URL(issuer).origin) return reply.code(502).send("Invalid provider response")
    reply.header("Set-Cookie", start.headers.getSetCookie())
    return reply.redirect(url)
  })
}
