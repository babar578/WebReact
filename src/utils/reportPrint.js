/**
 * Browser print helpers for account reports and voucher printouts.
 */

const PRINT_DOCUMENT_STYLES = `
  body { font-family: 'Segoe UI', system-ui, sans-serif; font-size: 12px; color: #111; margin: 16px; }
  h1 { font-size: 18px; margin: 0 0 4px; }
  .report-print-meta { color: #555; font-size: 11px; margin-bottom: 16px; }
  table { width: 100%; border-collapse: collapse; }
  th, td { border: 1px solid #ccc; padding: 4px 6px; text-align: left; }
  th { background: #f0f0f0; font-weight: 600; }
  .num { text-align: right; font-variant-numeric: tabular-nums; }
  .group-header td { background: #e8f4fc; font-weight: 700; }
  .total-row td { background: #f5f5f5; font-weight: 700; }
  .draft-watermark {
    position: fixed; top: 40%; left: 50%; transform: translate(-50%, -50%) rotate(-30deg);
    font-size: 72px; color: rgba(200,0,0,0.12); font-weight: 700; pointer-events: none; z-index: 0;
  }
  .voucher-print-rpt { position: relative; font-family: Arial, sans-serif; font-size: 7.5pt; max-width: 727px; margin: 0 auto; }
  .voucher-print-rpt__title { font-size: 14.25pt; font-weight: 700; margin: 0 0 8px; color: #404650; }
  .voucher-print-rpt__rule { border: none; border-top: 1px solid #333; margin: 0 0 10px; }
  .voucher-print-rpt__meta { display: flex; justify-content: space-between; margin-bottom: 12px; }
  .voucher-print-rpt__meta-col--right { text-align: right; }
  .voucher-print-rpt__label { font-weight: 700; }
  .voucher-print-rpt__table th { background: rgba(128,128,192,0.55); font-weight: 700; }
  .voucher-print-rpt__table th, .voucher-print-rpt__table td { border: 1px solid #999; padding: 3px 5px; }
  .voucher-print-rpt__totals { display: flex; justify-content: flex-end; margin-bottom: 8px; }
  .voucher-print-rpt__totals-spacer { flex: 1; }
  .voucher-print-rpt__total-cell { min-width: 90px; padding: 4px 5px; font-weight: 700; text-align: right; background: rgba(128,128,192,0.55); border: 1px solid #999; }
  .voucher-print-rpt__flags { display: flex; justify-content: flex-end; gap: 16px; margin-bottom: 24px; }
  .voucher-print-rpt__signatures { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-top: 24px; }
    .voucher-print-rpt__sig { text-align: center; font-weight: 700; font-style: italic; padding-top: 4px; border-top: 1px solid #333; }
    .ledger-print-rpt { font-family: Tahoma, Arial, sans-serif; font-size: 8pt; max-width: 727px; margin: 0 auto; }
    .ledger-print-rpt__main-title { font-size: 11pt; font-weight: 700; margin: 0 0 4px; }
    .ledger-print-rpt__sub-title { font-size: 8pt; font-weight: 700; margin: 0 0 8px; }
    .ledger-print-rpt__table thead th { background: rgb(251,213,181); font-weight: 700; padding: 3px 4px; border: 1px solid #999; }
    .ledger-print-rpt__table td { padding: 2px 4px; border-bottom: 0.5px solid #ddd; font-size: 7pt; }
    .ledger-print-rpt__table .num, .ledger-print-rpt__total-cell { text-align: right; font-variant-numeric: tabular-nums; }
    .ledger-print-rpt__total-cell { font-weight: 700; border-bottom: 2px double #666; min-width: 72px; display: inline-block; margin-left: 4px; }
    .ledger-print-rpt__group-totals { display: flex; justify-content: flex-end; margin: 8px 0 16px; }
    .ledger-print-rpt__totals-spacer { flex: 1; }
    .ledger-print-rpt__sig { text-align: center; border-top: 1px solid #333; padding-top: 4px; font-size: 8pt; }
    .ledger-print-rpt__extra-text { font-size: 7pt; border-top: 0.5px solid #ccc; }
    .ledger-print-rpt__group { page-break-inside: avoid; break-inside: avoid; }
    .ledger-print-rpt__group:not(:last-child) { page-break-after: always; break-after: page; }
    .trb-print-rpt { font-family: Tahoma, Arial, sans-serif; font-size: 8pt; max-width: 727px; margin: 0 auto; }
    .trb-print-rpt__header-top { display: flex; justify-content: space-between; align-items: flex-start; }
    .trb-print-rpt__main-title { font-size: 11pt; font-weight: 700; margin: 0; }
    .trb-print-rpt__sub-title { font-size: 8pt; font-weight: 700; margin: 2px 0 0; }
    .trb-print-rpt__company { font-size: 9pt; font-weight: 700; text-align: right; }
    .trb-print-rpt__rule { border: none; border-top: 1px solid #333; margin: 4px 0 0; }
    .trb-print-rpt__fy-row { text-align: right; font-size: 7pt; margin-bottom: 4px; }
    .trb-print-rpt__table { width: 100%; border-collapse: collapse; table-layout: fixed; }
    .trb-print-rpt__table thead th { background: rgb(251,213,181); font-weight: 700; padding: 3px 4px; border: 1px solid #999; }
    .trb-print-rpt__table thead th.col-amt { text-align: right; }
    .trb-print-rpt__table td { padding: 2px 4px; border: 0.5px solid #ccc; font-size: 7pt; }
    .trb-print-rpt__table td.col-code { text-align: center; }
    .trb-print-rpt__table .num { text-align: right; font-variant-numeric: tabular-nums; }
    .trb-print-rpt__table tfoot td { background: rgb(251,213,181); font-weight: 700; border: 1px solid #999; }
    .trb-print-rpt__table tfoot .trb-print-rpt__total-spacer { background: transparent; border: none; }
    .trb-print-rpt__signatures { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-top: 80px; }
    .trb-print-rpt__sig { text-align: center; border-top: 1px solid #333; padding-top: 4px; font-size: 8pt; }
    .item-ledger-print-rpt, .item-trial-print-rpt { font-family: Tahoma, Arial, sans-serif; font-size: 8pt; max-width: 827px; margin: 0 auto; color: #000; }
    .item-ledger-print-rpt__main-title, .item-trial-print-rpt__main-title { font-size: 11pt; font-weight: 700; margin: 0; }
    .item-ledger-print-rpt__sub-title, .item-trial-print-rpt__sub-title { font-size: 8pt; font-weight: 700; margin: 0.15rem 0 0; }
    .item-ledger-print-rpt__company, .item-trial-print-rpt__company { font-size: 9pt; font-weight: 700; text-align: right; }
    .item-ledger-print-rpt__address, .item-trial-print-rpt__address { font-size: 7pt; font-style: italic; text-align: right; }
    .item-ledger-print-rpt__titles, .item-trial-print-rpt__titles { text-align: right; }
    .item-ledger-print-rpt__rule, .item-trial-print-rpt__rule { border: none; border-top: 1px solid #333; margin: 0.5rem 0; }
    .item-ledger-print-rpt__group { margin-bottom: 1.5rem; page-break-inside: avoid; break-inside: avoid; }
    .item-ledger-print-rpt__group:not(:last-child) { page-break-after: always; break-after: page; }
    .item-ledger-print-rpt__group-header, .item-trial-print-rpt__meta-row { font-size: 8pt; margin-bottom: 0.5rem; }
    .item-ledger-print-rpt__fy, .item-trial-print-rpt__fy { text-align: right; }
    .item-ledger-print-rpt__item-name { font-weight: 700; margin-top: 0.25rem; }
    .item-ledger-print-rpt__table, .item-trial-print-rpt__table { width: 100%; border-collapse: collapse; margin-bottom: 0.5rem; }
    .item-ledger-print-rpt__table th, .item-ledger-print-rpt__table td, .item-trial-print-rpt__table th, .item-trial-print-rpt__table td { border: 0.5px solid #999; padding: 2px 4px; font-size: 7pt; }
    .item-ledger-print-rpt__table thead th, .item-trial-print-rpt__table thead th { background: rgb(251,213,181); font-weight: 700; }
    .item-ledger-print-rpt__table .num, .item-trial-print-rpt__table .num { text-align: right; font-variant-numeric: tabular-nums; }
    .item-trial-print-rpt__table .center { text-align: center; }
    .item-ledger-print-rpt__particulars { white-space: pre-line; }
    .item-ledger-print-rpt__group-footer { margin-top: 0.5rem; font-size: 7pt; }
    .item-ledger-print-rpt__group-totals { display: flex; justify-content: flex-end; gap: 1rem; }
    .item-ledger-print-rpt__signatures, .item-trial-print-rpt__signatures { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1rem; margin-top: 2rem; text-align: center; font-size: 8pt; }
    .item-ledger-print-rpt__signatures { grid-template-columns: repeat(2, 1fr); }
    .item-trial-print-rpt__sig { border-top: 1px solid #333; padding-top: 0.35rem; }
    .item-trial-print-rpt__page-info { display: flex; justify-content: space-between; margin-top: 1rem; font-size: 7pt; color: #666; }
    @media print { body { margin: 8px; } }
`

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

/**
 * Print HTML via a hidden iframe (avoids popup blockers and noopener null window).
 * @param {string} title
 * @param {string} bodyHtml
 * @returns {boolean}
 */
export function printHtmlDocument(title, bodyHtml) {
  const iframe = document.createElement('iframe')
  iframe.setAttribute('title', escapeHtml(title))
  iframe.style.cssText =
    'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden;'
  document.body.appendChild(iframe)

  const win = iframe.contentWindow
  if (!win) {
    iframe.remove()
    return false
  }

  win.document.open()
  win.document.write(`<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(title)}</title>
  <style>${PRINT_DOCUMENT_STYLES}</style>
</head>
<body>${bodyHtml}</body>
</html>`)
  win.document.close()

  const cleanup = () => {
    iframe.remove()
  }

  const runPrint = () => {
    try {
      win.focus()
      win.print()
    } catch {
      cleanup()
      return
    }
    win.addEventListener('afterprint', cleanup, { once: true })
    setTimeout(cleanup, 2000)
  }

  if (win.document.readyState === 'complete') {
    setTimeout(runPrint, 150)
  } else {
    win.addEventListener('load', () => setTimeout(runPrint, 150), { once: true })
  }

  return true
}

/**
 * Print the contents of a DOM element by id (in-page preview modal).
 * Uses outerHTML clone so checkbox checked state is preserved.
 * @param {string} elementId
 * @returns {boolean}
 */
export function printElementById(elementId) {
  const el = document.getElementById(elementId)
  if (!el) return false

  const title = el.getAttribute('data-print-title') || 'Report'
  const clone = el.cloneNode(true)
  return printHtmlDocument(title, clone.innerHTML)
}
