import { useState } from 'react'
import Button from '../../../components/common/Button'
import ReportPrintModal from './ReportPrintModal'
import CoaListingPrintView from './CoaListingPrintView'

/**
 * Print button for COA setup lists — uses already-loaded grid rows (no refetch).
 */
export default function CoaPrintToolbarButton({ title, columns, rows, disabled = false }) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        disabled={disabled || !rows?.length}
        onClick={() => setOpen(true)}
      >
        Print
      </Button>
      <ReportPrintModal
        isOpen={open}
        title={title}
        printElementId="coa-listing-print"
        onClose={() => setOpen(false)}
      >
        <CoaListingPrintView title={title} columns={columns} rows={rows} />
      </ReportPrintModal>
    </>
  )
}
