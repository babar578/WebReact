/**
 * Normalizes API list responses — handles raw arrays and common wrappers.
 * @param {unknown} data
 * @returns {object[]}
 */
export function extractApiList(data) {
  if (Array.isArray(data)) return data
  if (data && typeof data === 'object') {
    if (Array.isArray(data.result)) return data.result
    if (Array.isArray(data.content)) return data.content
    if (Array.isArray(data.data)) return data.data
    if (Array.isArray(data.items)) return data.items
  }
  return []
}
