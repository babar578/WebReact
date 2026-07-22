import { useCallback, useState } from 'react'
import { useToast } from '../context/ToastContext'
import { getApiErrorMessage } from '../utils/apiError'

/**
 * Purchase / sale invoice print — list fetch or form in-memory data.
 * @param {import('../constants/purchaseRegistry').PurchaseTypeConfig | import('../constants/saleRegistry').SaleTypeConfig} config
 * @param {ReturnType<import('../services/spService').createSpService>} service
 */
export function useSpPrint(config, service) {
  const { showError } = useToast()
  const [printOpen, setPrintOpen] = useState(false)
  const [printLoading, setPrintLoading] = useState(false)
  const [printDoc, setPrintDoc] = useState({ header: null, lines: [] })

  const closePrint = useCallback(() => {
    setPrintOpen(false)
    setPrintDoc({ header: null, lines: [] })
  }, [])

  const openPrintFromData = useCallback(
    (header, lines) => {
      if (!lines?.length) {
        showError('No line items found for this invoice.')
        return
      }
      setPrintDoc({ header, lines })
      setPrintLoading(false)
      setPrintOpen(true)
    },
    [showError]
  )

  const openPrintBySpInvNo = useCallback(
    async (spInvNo, fyCode, shopCode, fallbackHeader = null) => {
      if (!service) return

      setPrintOpen(true)
      setPrintLoading(true)
      setPrintDoc({ header: null, lines: [] })

      try {
        const result = await service.getBySpInvNo(spInvNo, fyCode, shopCode)
        const lines = result?.lines || []
        if (!lines.length) {
          setPrintOpen(false)
          showError('No line items found for this invoice.')
          return
        }
        setPrintDoc({ header: result.header || fallbackHeader, lines })
      } catch (err) {
        setPrintOpen(false)
        showError(getApiErrorMessage(err, `Failed to load ${config?.label?.toLowerCase() || 'invoice'} for printing`))
      } finally {
        setPrintLoading(false)
      }
    },
    [service, config, showError]
  )

  return {
    printOpen,
    printLoading,
    printDoc,
    closePrint,
    openPrintFromData,
    openPrintBySpInvNo,
  }
}
