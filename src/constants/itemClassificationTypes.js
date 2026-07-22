/**
 * Item Classification (IMCL1–4) menu route resolution.
 *
 * Database menu rows may use legacy MVC murls that are not exact MENU_URL_MAP keys.
 * This module resolves known patterns (parallel to shopParameterTypes.js / COA routes)
 * and falls back to menu display names like "Item - Level 1".
 */

const IMCL_LIST_ROUTES = {
  1: '/item-classification/imcl1',
  2: '/item-classification/imcl2',
  3: '/item-classification/imcl3',
  4: '/item-classification/imcl4',
}

function routeForLevel(level) {
  return IMCL_LIST_ROUTES[Number(level)] ?? null
}

/**
 * Resolve legacy MVC murl → React list route for IMCL1–4.
 * @param {string} path — e.g. /Setups/ICI/ICIL1, /Setups/SetupIMIMCL1
 * @returns {string|null}
 */
export function resolveItemClassificationMenuPath(path) {
  if (!path?.trim()) return null

  const normalized = path.startsWith('/') ? path : `/${path}`

  // Parallel to COA: /Setups/ICI/ICIL1 … /Setups/ICI/ICIL4
  const iciMatch = normalized.match(/^\/Setups\/ICI\/ICI?L?([1-4])\s*$/i)
  if (iciMatch) return routeForLevel(iciMatch[1])

  // /Setups/IM/IMCL1 … /Setups/IM/IMCL4
  const imMatch = normalized.match(/^\/Setups\/IM\/IMCL([1-4])\s*$/i)
  if (imMatch) return routeForLevel(imMatch[1])

  // Model naming: SetupIMIMCL1 (pMdl_tSTI_IMIMCL1s)
  const setupImimcl = normalized.match(/SetupIMIMCL([1-4])\s*$/i)
  if (setupImimcl) return routeForLevel(setupImimcl[1])

  // Trailing segment: …/IMCL1
  const segmentMatch = normalized.match(/\/IMCL([1-4])\s*$/i)
  if (segmentMatch) return routeForLevel(segmentMatch[1])

  // ItemLevel1, Item_Level_1, etc.
  const itemLevel = normalized.match(/Item[_\s-]?Level[_\s-]?([1-4])\s*$/i)
  if (itemLevel) return routeForLevel(itemLevel[1])

  return null
}

/**
 * Resolve menu display name → React route (e.g. "Item - Level 1").
 * @param {string} menuName
 * @returns {string|null}
 */
export function resolveItemClassificationMenuByName(menuName) {
  if (!menuName?.trim()) return null

  const levelMatch = menuName.match(/Item\s*[-–]?\s*Level\s*([1-4])\s*$/i)
  if (levelMatch) return routeForLevel(levelMatch[1])

  const imclMatch = menuName.match(/\bIMCL\s*([1-4])\s*$/i)
  if (imclMatch) return routeForLevel(imclMatch[1])

  return null
}
