/**
 * Fetch implementation used by LLM model discovery and model providers.
 *
 * The web build keeps the browser default. A desktop shell can install a
 * native HTTP client here so requests are not subject to CORS or page CSP.
 */
let configuredHttpTransport: typeof fetch | undefined

/**
 * Returns the configured LLM transport, falling back to the browser `fetch`.
 *
 * @returns Fetch implementation used for LLM requests.
 */
export function acapLlmResolveHttpTransport(): typeof fetch {
  return configuredHttpTransport ?? globalThis.fetch.bind(globalThis)
}

/**
 * Installs the fetch implementation used by LLM model discovery and providers.
 *
 * @param fetchImpl - Native or custom fetch implementation; pass `undefined`
 *   to restore the browser default.
 */
export function acapLlmSetHttpTransport(fetchImpl?: typeof fetch): void {
  configuredHttpTransport = fetchImpl
}
