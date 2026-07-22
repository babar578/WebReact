/**
 * Thin wrapper around localStorage for auth persistence.
 * Separated so we can swap to sessionStorage or cookies later without touching components.
 */

export const storage = {
  get(key) {
    try {
      const raw = localStorage.getItem(key)
      return raw ? JSON.parse(raw) : null
    } catch {
      return null
    }
  },

  set(key, value) {
    localStorage.setItem(key, JSON.stringify(value))
  },

  remove(key) {
    localStorage.removeItem(key)
  },

  getString(key) {
    return localStorage.getItem(key)
  },

  setString(key, value) {
    localStorage.setItem(key, value)
  },
}
