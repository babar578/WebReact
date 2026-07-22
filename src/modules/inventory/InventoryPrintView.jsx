import { formatBoolean, formatDate, formatNumber, formatText } from '../../utils/formatters'

/**
 * Simple inventory document print preview (HTML stand-in for rpt_TI_ID2.repx).
 */
export default function InventoryPrintView({ header, lines = [], config }) {
  if (!header) return null

  const draft = !header.IsLocked
  const title = `${config?.ttCode || header.TTCode} - ${config?.label || header.TTName || ''}`

  return (
    <div id="inventory-doc-print" className="sp-invoice-print">
      {draft && <div className="sp-invoice-print__draft">DRAFT</div>}
      <header className="sp-invoice-print__header">
        <h2>{title}</h2>
        <p>
          <strong>{formatText(header.InvDocNoF)}</strong>
          {' · '}
          {formatDate(header.InvDocDate)}
        </p>
      </header>

      <section className="sp-invoice-print__meta">
        <div>
          <span>Store</span>
          <strong>{formatText(header.StoreName)}</strong>
        </div>
        {Number(header.StoreCodeRef) > 0 && (
          <div>
            <span>Ref Store</span>
            <strong>{formatText(header.StoreNameRef)}</strong>
          </div>
        )}
        <div>
          <span>Currency</span>
          <strong>
            {formatText(header.CurName)} @ {formatNumber(header.ExRate)}
          </strong>
        </div>
        <div>
          <span>Locked</span>
          <strong>{formatBoolean(header.IsLocked)}</strong>
        </div>
        {header.InvDocNoFRef && (
          <div>
            <span>Source Doc</span>
            <strong>{formatText(header.InvDocNoFRef)}</strong>
          </div>
        )}
      </section>

      <table className="data-table sp-invoice-print__lines">
        <thead>
          <tr>
            <th>#</th>
            <th>Item</th>
            <th>UOM</th>
            <th>Qty</th>
            <th>Rate</th>
            <th>Disc%</th>
            <th>Freight</th>
            <th>Net</th>
          </tr>
        </thead>
        <tbody>
          {lines
            .filter((l) => Number(l.IMCL4Code) > 0)
            .map((line) => (
              <tr key={line._id || line.InvDocLNo}>
                <td>{line.InvDocLNo}</td>
                <td>{formatText(line.IMCL4Name)}</td>
                <td>{formatText(line.UnitName || line.UOM)}</td>
                <td>{formatNumber(line.Qty)}</td>
                <td>{formatNumber(line.Rate)}</td>
                <td>{formatNumber(line.DiscPer)}</td>
                <td>{formatNumber(line.Freight)}</td>
                <td>{formatNumber(line.xNetAmount)}</td>
              </tr>
            ))}
        </tbody>
      </table>

      {header.Remarks ? (
        <p className="sp-invoice-print__remarks">
          <strong>Remarks:</strong> {header.Remarks}
        </p>
      ) : null}
    </div>
  )
}
