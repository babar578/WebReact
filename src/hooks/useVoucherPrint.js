import { useCallback, useMemo, useState } from 'react'
import { useToast } from '../context/ToastContext'
import { useSessionFy } from './useSessionFy'
import { getVoucherService } from '../services/voucherService'
import { getApiErrorMessage } from '../utils/apiError'

/**
 * Shared voucher print state — list row fetch or form in-memory data.
 * @param {import('../constants/voucherRegistry').VoucherTypeConfig} config
 */
export function useVoucherPrint(config) {
  const { showError } = useToast()
  const { fyCode } = useSessionFy()
  const service = useMemo(() => getVoucherService(config), [config])

  const [printOpen, setPrintOpen] = useState(false)
  const [printLoading, setPrintLoading] = useState(false)
  const [printVoucher, setPrintVoucher] = useState({ header: null, lines: [] })

  const closePrint = useCallback(() => {
    setPrintOpen(false)
    setPrintVoucher({ header: null, lines: [] })
  }, [])

  /** Print from already-loaded header + lines (edit form). */
  const openPrintFromData = useCallback(
    (header, lines) => {
      if (!lines?.length) {
        showError('No voucher lines found for this voucher.')
        return
      }
      setPrintVoucher({ header, lines })
      setPrintLoading(false)
      setPrintOpen(true)
    },
    [showError]
  )

  /** Fetch voucher by VrNo then open print preview (list row). */
  const openPrintByVrNo = useCallback(
    async (vrNo, fallbackHeader = null) => {
      setPrintOpen(true)
      setPrintLoading(true)
      setPrintVoucher({ header: null, lines: [] })

      try {
        const result = await service.getByVrNo(vrNo, fyCode)
        const lines = result?.lines || []
        if (!lines.length) {
          setPrintOpen(false)
          showError('No voucher lines found for this voucher.')
          return
        }
        setPrintVoucher({ header: result.header || fallbackHeader, lines })
      } catch (err) {
        setPrintOpen(false)
        showError(getApiErrorMessage(err, 'Failed to load voucher for printing'))
      } finally {
        setPrintLoading(false)
      }
    },
    [service, fyCode, showError]
  )

  return {
    printOpen,
    printLoading,
    printVoucher,
    closePrint,
    openPrintFromData,
    openPrintByVrNo,
  }
}
