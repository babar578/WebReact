import { formatDate, formatDateTime, formatNumber, formatText } from '../../utils/formatters'
import { formatParameterDisplay } from '../../models/MobileSoModel'

/**
 * Gift Pass print / reprint template — linked to Sales Order.
 */
export default function GiftPassPrintView({ giftPass, salesOrder }) {
  if (!giftPass) return null

  const so = salesOrder || {}
  const reprint = Boolean(giftPass.IsReprint) || Number(giftPass.PrnCntr) > 1

  return (
    <div id="gift-pass-print" className="sp-invoice-print">
      {reprint && <div className="sp-invoice-print__draft">REPRINT</div>}

      <header className="sp-invoice-print__header">
        <div className="sp-invoice-print__brand">
          <strong>bmSmartX</strong>
          <span>Company Logo</span>
        </div>
        <h2>Gift Pass</h2>
        <p>
          <strong>{formatText(giftPass.GPNoF)}</strong>
          {' · '}
          {formatDate(giftPass.GPDate)}
        </p>
      </header>

      <section className="sp-invoice-print__meta">
        <div>
          <span>Sales Order</span>
          <strong>{formatText(giftPass.SONoF || so.SONoF)}</strong>
        </div>
        <div>
          <span>Order Date</span>
          <strong>{formatDate(so.SODate)}</strong>
        </div>
        <div>
          <span>Distributor</span>
          <strong>
            {formatText(
              formatParameterDisplay(
                giftPass.PrmCodeDistName || so.PrmCodeDistName,
                giftPass.PrmCodeDist || so.PrmCodeDist
              )
            )}
          </strong>
        </div>
        <div>
          <span>Warehouse</span>
          <strong>{formatText(giftPass.StoreName || so.StoreName)}</strong>
        </div>
        <div>
          <span>Division</span>
          <strong>
            {formatText(formatParameterDisplay(so.PrmCodeDivsName, so.PrmCodeDivs))}
          </strong>
        </div>
        <div>
          <span>Shop</span>
          <strong>{formatText(giftPass.MShopName || so.MShopName)}</strong>
        </div>
        <div>
          <span>Customer</span>
          <strong>{formatText(so.MShopNameAlt || giftPass.MShopName || so.MShopName)}</strong>
        </div>
        <div>
          <span>Salesman</span>
          <strong>{formatText(giftPass.UName || so.UName)}</strong>
        </div>
        <div>
          <span>Print Count</span>
          <strong>{formatNumber(giftPass.PrnCntr)}</strong>
        </div>
      </section>

      <table className="data-table sp-invoice-print__lines">
        <thead>
          <tr>
            <th>#</th>
            <th>Product</th>
            <th>Unit</th>
            <th>Qty</th>
            <th>FOC Qty</th>
            <th>Remarks</th>
          </tr>
        </thead>
        <tbody>
          {(giftPass.lines || []).map((line) => (
            <tr key={line._id || line.GPLNo}>
              <td>{line.GPLNo}</td>
              <td>{formatText(line.IMCL4Name)}</td>
              <td>{formatText(line.UnitName)}</td>
              <td>{formatNumber(line.Qty)}</td>
              <td>{formatNumber(line.QtyFOC)}</td>
              <td>{formatText(line.Remarks)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {giftPass.Remarks ? (
        <p className="sp-invoice-print__remarks">
          <strong>Remarks:</strong> {giftPass.Remarks}
        </p>
      ) : null}

      <section className="sp-invoice-print__meta">
        <div>
          <span>Gift Pass Information</span>
          <strong>
            {formatText(giftPass.GPNoF)} · Status {formatText(giftPass.Status)}
          </strong>
        </div>
        <div>
          <span>Issued</span>
          <strong>{formatDateTime(giftPass.ETime)}</strong>
        </div>
      </section>

      <footer className="sp-invoice-print__footer">
        <p>
          Linked SO: {formatText(giftPass.SONoF)} · Machine: {formatText(giftPass.MachID)} · UID:{' '}
          {formatText(giftPass.UID)}
        </p>
        <p>Printed from bmSmartX ERP — Gift Pass Module</p>
      </footer>
    </div>
  )
}
