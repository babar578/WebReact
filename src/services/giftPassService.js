/**
 * Gift Pass service — linked to Mobile Sales Orders.
 * Uses localStorage until /tTI_GP API endpoints exist (see API_ENDPOINTS.TTI_GP).
 */

import {
  GIFT_PASS_STORAGE_KEY,
  buildGiftPassFromSalesOrder,
  formatGiftPassNo,
  normalizeGiftPass,
} from '../models/GiftPassModel'

function readAll() {
  try {
    const raw = localStorage.getItem(GIFT_PASS_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return (Array.isArray(parsed) ? parsed : []).map(normalizeGiftPass)
  } catch {
    return []
  }
}

function writeAll(list) {
  localStorage.setItem(GIFT_PASS_STORAGE_KEY, JSON.stringify(list))
}

function nextGpNo(list) {
  return (list || []).reduce((m, g) => Math.max(m, Number(g.GPNo) || 0), 0) + 1
}

function pushHistory(pass, action, userName = '') {
  const entry = {
    action,
    at: new Date().toISOString(),
    by: userName || pass.UName || '',
    prnCntr: Number(pass.PrnCntr) || 0,
  }
  return {
    ...pass,
    history: [...(pass.history || []), entry],
  }
}

export const giftPassService = {
  async getAll() {
    return readAll().sort((a, b) => Number(b.GPNo) - Number(a.GPNo))
  },

  async getBySONo(soNo) {
    const no = Number(soNo)
    return (await this.getAll()).filter((g) => Number(g.SONo) === no)
  },

  async getByGPNo(gpNo) {
    const no = Number(gpNo)
    return (await this.getAll()).find((g) => Number(g.GPNo) === no) || null
  },

  /**
   * Create a gift pass linked to a sales order.
   * Supports multiple gift passes per order.
   */
  async create({ header, lines, giftPass, auditUser }) {
    const list = readAll()
    const gpNo = nextGpNo(list)
    const draft =
      giftPass ||
      buildGiftPassFromSalesOrder(header, lines, {
        UName: auditUser?.uName || auditUser?.UName || header?.UName || '',
      })

    let saved = normalizeGiftPass({
      ...draft,
      GPNo: gpNo,
      GPNoF: draft.GPNoF || formatGiftPassNo(gpNo, header?.SONoF || draft.SONoF),
      SONo: Number(header?.SONo || draft.SONo) || 0,
      SONoF: header?.SONoF || draft.SONoF || '',
      MShopCode: Number(header?.MShopCode ?? draft.MShopCode) || 0,
      MShopName: header?.MShopName || draft.MShopName || '',
      PrmCodeDist: Number(header?.PrmCodeDist ?? draft.PrmCodeDist) || 0,
      PrmCodeDistName: header?.PrmCodeDistName || draft.PrmCodeDistName || '',
      StoreCode: Number(header?.StoreCode ?? draft.StoreCode) || 0,
      StoreName: header?.StoreName || draft.StoreName || '',
      UName: auditUser?.uName || auditUser?.UName || draft.UName || '',
      MachID: 'WEB',
      ETime: new Date().toISOString(),
      UID: crypto.randomUUID?.() || `gp-${gpNo}-${Date.now()}`,
      PrnCntr: 0,
      IsReprint: false,
      Status: 'Active',
      lines: (draft.lines || [])
        .filter((l) => Number(l.IMCL4Code) > 0 || Number(l.Qty) > 0)
        .map((l, i) => ({ ...l, GPNo: gpNo, GPLNo: i + 1 })),
      history: [],
    })

    saved = pushHistory(saved, 'Created', saved.UName)
    writeAll([saved, ...list])
    return saved
  },

  async update(giftPass, auditUser) {
    const list = readAll()
    const idx = list.findIndex((g) => Number(g.GPNo) === Number(giftPass.GPNo))
    if (idx < 0) throw new Error('Gift pass not found')

    let saved = normalizeGiftPass({
      ...list[idx],
      ...giftPass,
      UName: auditUser?.uName || auditUser?.UName || giftPass.UName || list[idx].UName,
      ETime: new Date().toISOString(),
    })
    saved = pushHistory(saved, 'Updated', saved.UName)
    list[idx] = saved
    writeAll(list)
    return saved
  },

  /** Increment print counter and record reprint history */
  async recordPrint(gpNo, { isReprint = false, auditUser } = {}) {
    const list = readAll()
    const idx = list.findIndex((g) => Number(g.GPNo) === Number(gpNo))
    if (idx < 0) throw new Error('Gift pass not found')

    let saved = {
      ...list[idx],
      PrnCntr: (Number(list[idx].PrnCntr) || 0) + 1,
      IsReprint: Boolean(isReprint) || Number(list[idx].PrnCntr) > 0,
    }
    saved = pushHistory(
      saved,
      saved.IsReprint ? 'Reprinted' : 'Printed',
      auditUser?.uName || auditUser?.UName || saved.UName
    )
    list[idx] = normalizeGiftPass(saved)
    writeAll(list)
    return list[idx]
  },

  async getHistory(gpNo) {
    const pass = await this.getByGPNo(gpNo)
    return pass?.history || []
  },
}
