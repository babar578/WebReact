import { resolveMenuPath } from '../constants/routes'

/**
 * Menu model — mirrors Mdl_tSC_MRU from bmSmartX.MODELS.MdlSecuritys.
 *
 * How the menu API works:
 * GET /api/tSC_MRU/GettSC_MRUAsync returns a flat list of menu rows for ALL users.
 * Each row describes one menu entry (parent or child) with ordering fields ms/mss.
 *
 * Parent-child relationships:
 * - Parent row:  mnp = ""  (empty parent name)
 * - Child row:   mnp = parent's mn value (e.g. "Configuration")
 *
 * User-based filtering (client-side):
 * Only rows where uName matches the logged-in user AND isEnable/isVisible are shown.
 * This makes navigation role/user-specific without a separate menu API per user.
 */

/**
 * @typedef {Object} MenuItem
 * @property {string} uName
 * @property {string} mnp   - Parent menu name (empty string = top-level)
 * @property {string} mn    - Menu display name
 * @property {string} md    - Menu description (tooltip / page subtitle)
 * @property {string} murl  - Legacy MVC path; mapped to React Router paths
 * @property {number} ms    - Primary sort order
 * @property {number} mss   - Secondary sort order within parent
 * @property {boolean} isEnable
 * @property {boolean} isVisible
 * @property {string} uid
 */

/**
 * @typedef {MenuItem & {
 *   routePath: string,
 *   children: Array<MenuItem & { routePath: string }>
 * }} MenuTreeNode
 */

/**
 * Normalizes API JSON (camelCase or PascalCase) into a consistent MenuItem shape.
 * @param {object} raw
 * @returns {MenuItem}
 */
export function normalizeMenuItem(raw) {
  return {
    uName: raw.uName ?? raw.UName ?? '',
    mnp: raw.mnp ?? raw.MNP ?? '',
    mn: raw.mn ?? raw.MN ?? '',
    md: raw.md ?? raw.MD ?? '',
    murl: raw.murl ?? raw.MURL ?? '',
    ms: Number(raw.ms ?? raw.MS ?? 0),
    mss: Number(raw.mss ?? raw.MSS ?? 0),
    isEnable: raw.isEnable ?? raw.IsEnable ?? false,
    isVisible: raw.isVisible ?? raw.IsVisible ?? false,
    uid: raw.uid ?? raw.UID ?? '',
  }
}

/**
 * Filters flat menu list to the current user and active/visible entries only.
 * @param {object[]} items
 * @param {string} username
 * @returns {MenuItem[]}
 */
export function filterMenusForUser(items, username) {
  const normalizedUser = username?.trim().toLowerCase()
  if (!normalizedUser) return []

  return (Array.isArray(items) ? items : [])
    .map(normalizeMenuItem)
    .filter(
      (item) =>
        item.uName?.trim().toLowerCase() === normalizedUser &&
        item.isEnable &&
        item.isVisible
    )
    .sort((a, b) => a.ms - b.ms || a.mss - b.mss || a.mn.localeCompare(b.mn))
}

/**
 * Builds a hierarchical menu tree from a flat, filtered list.
 *
 * Algorithm:
 * 1. Top-level nodes have mnp === ""
 * 2. Children are rows where mnp === parent.mn
 * 3. routePath is derived from murl via resolveMenuPath() (see constants/routes.js)
 *
 * @param {MenuItem[]} items — already filtered for user
 * @returns {MenuTreeNode[]}
 */
export function buildMenuTree(items) {
  const parents = items.filter((item) => !item.mnp?.trim())

  return parents.map((parent) => {
    const children = items
      .filter((child) => child.mnp?.trim() === parent.mn)
      .map((child) => ({
        ...child,
        routePath: resolveMenuPath(child.murl, child.mn),
      }))

    return {
      ...parent,
      routePath: resolveMenuPath(parent.murl, parent.mn),
      children,
    }
  })
}

/**
 * Flattens a menu tree back to a list (useful for route lookups).
 * @param {MenuTreeNode[]} tree
 * @returns {Array<MenuItem & { routePath: string }>}
 */
export function flattenMenuTree(tree) {
  return tree.flatMap((parent) => [
    parent,
    ...(parent.children ?? []),
  ])
}
