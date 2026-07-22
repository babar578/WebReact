import { emptyPurchaseLine, nextLineNumber } from '../../../models/PurchaseModel'

export function getActiveLines(lines) {
  return (lines || []).filter((l) => Number(l.IMCL4Code) > 0)
}

export function buildItemCategories(items) {
  const letters = new Set()
  ;(items || []).forEach((it) => {
    const ch = String(it.name || '').trim().charAt(0).toUpperCase()
    if (/[A-Z0-9]/.test(ch)) letters.add(ch)
  })
  return ['All', ...Array.from(letters).sort()]
}

export function filterCatalogItems(items, { search, category }) {
  let rows = items || []
  const term = search.trim().toLowerCase()
  if (term) {
    rows = rows.filter(
      (it) =>
        String(it.code).includes(term) ||
        String(it.name || '').toLowerCase().includes(term) ||
        String(it.desc || '').toLowerCase().includes(term)
    )
  }
  if (category && category !== 'All') {
    rows = rows.filter((it) =>
      String(it.name || '').trim().toUpperCase().startsWith(category)
    )
  }
  return rows
}

export function createLineFromItem(item, taxes, spInvLNo) {
  const tax = (taxes || []).find((t) => t.code === Number(item.taxCodeGst))
  return emptyPurchaseLine({
    SPInvLNo: spInvLNo,
    IMCL4Code: item.code,
    IMCL4Name: item.name,
    IMCL4Desc: item.desc || '',
    UnitName: item.unitName || '',
    IsFracQtyAllow: Boolean(item.isFracQtyAllow),
    IsSrNoRequired: Boolean(item.isSrNoRequired),
    PricePurchase: item.pricePurchase || 0,
    Rate: item.pricePurchase || '',
    TaxCodeGST: item.taxCodeGst || 0,
    TaxNameGST: item.taxNameGst || tax?.name || '',
    TaxPerGST: tax?.per || 0,
    Qty: 1,
  })
}

/** Add product or increment qty if already in cart */
export function addProductToCart(lines, item, taxes) {
  const active = getActiveLines(lines)
  const existing = active.find((l) => Number(l.IMCL4Code) === Number(item.code))
  if (existing) {
    const step = item.isFracQtyAllow ? 0.01 : 1
    const qty = (Number(existing.Qty) || 0) + step
    return lines.map((l) =>
      l._id === existing._id ? { ...l, Qty: item.isFracQtyAllow ? qty : Math.round(qty) } : l
    )
  }
  const spInvLNo = nextLineNumber(active)
  const newLine = createLineFromItem(item, taxes, spInvLNo)
  return [...active, newLine]
}

export function updateLineQty(lines, lineId, qty) {
  return lines.map((l) => (l._id === lineId ? { ...l, Qty: qty } : l))
}

export function removeLine(lines, lineId) {
  const remaining = lines.filter((l) => l._id !== lineId)
  return remaining.length ? remaining : []
}

export function renumberCartLines(lines) {
  let seq = 1
  return lines.map((line) => {
    if (!Number(line.IMCL4Code)) return line
    const next = { ...line, SPInvLNo: seq }
    seq += 1
    return next
  })
}
