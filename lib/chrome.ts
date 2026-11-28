// Pages that draw their own full-screen layout, so the site header and footer stay out
export function hidesSiteChrome(pathname: string) {
  return (
    /^\/(dashboard\/admin|login|signup|forgot-password|update-password)(\/|$)/.test(pathname) ||
    /^\/mocktest\/(?!attempt\/)[^/]+$/.test(pathname) ||
    /^\/mocktest\/attempt\/[^/]+\/review$/.test(pathname)
  )
}
