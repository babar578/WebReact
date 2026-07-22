import { formatBoolean, formatDate, formatNumber, formatText } from '../../utils/formatters'
import { formatParameterDisplay } from '../../models/MobileSoModel'

/**
 * Mobile Sales Order print preview.
 * @param {'order'|'info'} variant — order = Sales Order; info = Information Copy
 */
export default function MobileSoPrintView({ header, lines = [], config, variant = 'order' }) {
  if (!header) return null

  const isInfo = variant === 'info'
  const printId = isInfo ? 'mobile-so-info-print' : 'mobile-so-print'
  const title = isInfo
    ? 'Information Copy — Mobile Sales Order'
    : `${config?.ttCode || header.TTCode || 'SOM'} — Sales Order`
  const draft = !header.IsLocked

  return (
    <div id={printId} className="sp-invoice-print">
      {draft && <div className="sp-invoice-print__draft">DRAFT</div>}
      {isInfo && <div className="sp-invoice-print__draft">INFORMATION COPY</div>}

      <header className="sp-invoice-print__header">
        <div className="sp-invoice-print__brand">
          <strong>bmSmartX</strong>
          <span>Company Logo</span>
        </div>
        <h2>{title}</h2>
        <p>
          <strong>{formatText(header.SONoF)}</strong>
          {' · '}
          {formatDate(header.SODate)}
        </p>
      </header>

      <section className="sp-invoice-print__meta">
        <div>
          <span>Distributor</span>
          <strong>
            {formatText(formatParameterDisplay(header.PrmCodeDistName, header.PrmCodeDist))}
          </strong>
        </div>
        <div>
          <span>Warehouse</span>
          <strong>{formatText(header.StoreName)}</strong>
        </div>
        <div>
          <span>Division</span>
          <strong>
            {formatText(formatParameterDisplay(header.PrmCodeDivsName, header.PrmCodeDivs))}
          </strong>
        </div>
        <div>
          <span>Shop</span>
          <strong>{formatText(header.MShopName)}</strong>
        </div>
        <div>
          <span>Customer / Shop Alt</span>
          <strong>{formatText(header.MShopNameAlt || header.MShopName)}</strong>
        </div>
        <div>
          <span>Salesman</span>
          <strong>{formatText(header.UName)}</strong>
        </div>
        <div>
          <span>Currency</span>
          <strong>
            {formatText(header.CurName || header.CurAbbr)} @ {formatNumber(header.ExRate)}
          </strong>
        </div>
        <div>
          <span>Area / Zone / Territory</span>
          <strong>
            {formatText(formatParameterDisplay(header.PrmCodeAreaName, header.PrmCodeArea))}
            {' / '}
            {formatText(formatParameterDisplay(header.PrmCodeZoneName, header.PrmCodeZone))}
            {' / '}
            {formatText(formatParameterDisplay(header.PrmCodeTerrName, header.PrmCodeTerr))}
          </strong>
        </div>
        <div>
          <span>Channel / Sub Channel</span>
          <strong>
            {formatText(formatParameterDisplay(header.PrmCodeChnlName, header.PrmCodeChnl))}
            {' / '}
            {formatText(formatParameterDisplay(header.PrmCodeSchnName, header.PrmCodeSchn))}
          </strong>
        </div>
        <div>
          <span>Locked</span>
          <strong>{formatBoolean(header.IsLocked)}</strong>
        </div>
        <div>
          <span>GPS</span>
          <strong>
            {formatNumber(header.Latitude)}, {formatNumber(header.Longitude)}
          </strong>
        </div>
      </section>

      <table className="data-table sp-invoice-print__lines">
        <thead>
          <tr>
            <th>#</th>
            <th>Product</th>
            <th>Unit</th>
            <th>Qty</th>
            <th>FOC</th>
            <th>Rate</th>
            <th>Gross</th>
            <th>Disc</th>
            <th>Base Amt</th>
          </tr>
        </thead>
        <tbody>
          {lines
            .filter((l) => Number(l.IMCL4Code) > 0 || Number(l.SOLNo) > 0)
            .map((line) => (
              <tr key={line._id || line.SOLNo}>
                <td>{line.SOLNo}</td>
                <td>{formatText(line.IMCL4Name)}</td>
                <td>{formatText(line.UnitName)}</td>
                <td>{formatNumber(line.Qty)}</td>
                <td>{formatNumber(line.QtyFOC)}</td>
                <td>{formatNumber(line.Rate)}</td>
                <td>{formatNumber(line.xAmtGross)}</td>
                <td>{formatNumber(line.DiscAmt)}</td>
                <td>{formatNumber(line.xAmtGrossBase)}</td>
              </tr>
            ))}
        </tbody>
        <tfoot>
          <tr>
            <td colSpan={3}>
              <strong>Totals</strong>
            </td>
            <td>
              <strong>{formatNumber(header.QtyTotal)}</strong>
            </td>
            <td colSpan={2} />
            <td>
              <strong>{formatNumber(header.xAmtGrossTotal)}</strong>
            </td>
            <td colSpan={2} />
          </tr>
        </tfoot>
      </table>

      {header.Remarks ? (
        <p className="sp-invoice-print__remarks">
          <strong>Remarks:</strong> {header.Remarks}
        </p>
      ) : null}

      <footer className="sp-invoice-print__footer">
        <p>
          Machine: {formatText(header.MachID)} · User: {formatText(header.UName)} · UID:{' '}
          {formatText(header.UID)}
        </p>
        <p>Printed from bmSmartX ERP — Mobile Sales Order</p>
      </footer>
    </div>
  )
}
