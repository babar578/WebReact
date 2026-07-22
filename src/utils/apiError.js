/**
 * Normalize Axios / fetch errors into user-friendly messages.
 * 502 from the Vite dev proxy usually means the bmSmartX API is not running.
 */
export function getApiErrorMessage(err, fallback = 'Request failed') {
  if (!err) return fallback

  const status = err.response?.status
  const data = err.response?.data

  if (status === 502 || status === 503 || status === 504) {
    return 'API server is unavailable. Start the bmSmartX API (http://localhost:5157 or https://localhost:7014) and try again.'
  }

  if (!err.response) {
    return 'Unable to reach the API server. Check that the backend is running and your network connection is active.'
  }

  if (typeof data === 'string' && data.trim()) return data
  if (Array.isArray(data)) return data.join(', ')
  if (data && typeof data === 'object') {
    if (typeof data.message === 'string' && data.message.trim()) return data.message
    if (typeof data.title === 'string' && data.title.trim()) return data.title
  }

  if (typeof err.message === 'string' && err.message.trim()) {
    if (err.message.includes('status code 502')) {
      return 'API server is unavailable. Start the bmSmartX API and try again.'
    }
    return err.message
  }

  return fallback
}
