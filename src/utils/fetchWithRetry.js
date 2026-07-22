/**
 * Retry an async function with backoff — reduces failures when the API
 * cold-starts multiple cached list endpoints at once.
 */
export function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export async function fetchWithRetry(fn, { retries = 2, delayMs = 800 } = {}) {
  let lastError = null
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      return await fn()
    } catch (err) {
      lastError = err
      if (attempt < retries) {
        await sleep(delayMs * (attempt + 1))
      }
    }
  }
  throw lastError
}
