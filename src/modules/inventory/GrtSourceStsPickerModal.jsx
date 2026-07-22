import Button from '../../components/common/Button'
import ConfirmModal from '../../components/common/ConfirmModal'
import { formatBoolean, formatDate, formatText } from '../../utils/formatters'

/**
 * Locked STS picker for GRT create — mirrors Purchase Return source picker.
 */
export default function GrtSourceStsPickerModal({
  isOpen,
  candidates = [],
  loading = false,
  onSelect,
  onClose,
}) {
  const empty = !loading && candidates.length === 0

  return (
    <>
      <ConfirmModal
        isOpen={isOpen && (empty || loading)}
        title="Select a record of [STS - Transfer Note Store to Store]"
        message={
          loading
            ? 'Loading locked store transfers…'
            : 'There is no Transfer Note Store to Store, Please create first'
        }
        confirmLabel="Close"
        alertOnly
        onConfirm={onClose}
        onCancel={onClose}
      />

      {isOpen && !empty && !loading && (
        <div className="form-modal-backdrop" role="dialog" aria-modal="true">
          <div className="form-modal" style={{ maxWidth: '900px', width: '95%' }}>
            <header className="form-modal__header">
              <h2>Select a record of [STS - Transfer Note Store to Store]</h2>
              <Button type="button" variant="ghost" onClick={onClose}>
                Close
              </Button>
            </header>
            <div className="table-wrapper" style={{ maxHeight: '60vh', overflow: 'auto' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Document #</th>
                    <th>Date</th>
                    <th>To Store</th>
                    <th>Reference Store</th>
                    <th>Currency</th>
                    <th>Locked</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {candidates.map((row) => (
                    <tr key={row.InvDocNo}>
                      <td>{formatText(row.InvDocNoF)}</td>
                      <td>{formatDate(row.InvDocDate)}</td>
                      <td>{formatText(row.StoreNameRef)}</td>
                      <td>{formatText(row.StoreName)}</td>
                      <td>{formatText(row.CurName)}</td>
                      <td>
                        <span className={`badge ${row.IsLocked ? 'badge--success' : 'badge--muted'}`}>
                          {formatBoolean(row.IsLocked)}
                        </span>
                      </td>
                      <td>
                        <Button type="button" onClick={() => onSelect(row)}>
                          Select
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
