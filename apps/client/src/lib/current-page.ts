/** The page the visitor is on, as a same-origin callback. */
export function currentPage(): string {
  return window.location.pathname + window.location.search
}
