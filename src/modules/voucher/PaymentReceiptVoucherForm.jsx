import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { useVoucher } from '../../hooks/useVoucher'
import { useVoucherPrint } from '../../hooks/useVoucherPrint'
import { useAjvLookups } from '../../hooks/useAjvLookups'
import { useSessionFy } from '../../hooks/useSessionFy'
import { getVoucherService } from '../../services/voucherService'
import { getVoucherRoutes } from '../../constants/voucherRegistry'
import { getPaymentVoucherConfig } from './config/paymentVoucherConfig'
import {
  emptyVoucherHeader,
  normalizeVoucherHeader,
  enrichVoucherLinesFromLookups,
  formatAccountLabel,
  BASE_CURRENCY_CODE,
} from '../../models/VoucherModel'
import {
  emptyTopDetailLine,
  splitPaymentVoucherLines,
  validateTopDetailLine,
  validatePaymentGridLines,
  buildPaymentVoucherSaveLines,
  filterAccountsByGlcl3Type,
} from './paymentVoucherUtils'
import Button from '../../components/common/Button'
import ConfirmModal from '../../components/common/ConfirmModal'
import { PageLoader, PageError } from '../../components/common/PageState'
import ReportPrintModal from '../reports/components/ReportPrintModal'
import VoucherPrintView from '../reports/components/VoucherPrintView'
import VoucherFormFields, { validateVoucherHeader } from './VoucherFormFields'
import VoucherLineGrid from './VoucherLineGrid'
import VoucherTopDetailRow from './VoucherTopDetailRow'
import { getApiErrorMessage } from '../../utils/apiError'
import { getDefaultVoucherDate } from '../../utils/fyDates'

/**
 * Payment / receipt voucher Add & Edit — BPV, BRV, CPV, CRV (PgAccountsAJVVoucherAdd layout).
 */
export default function PaymentReceiptVoucherForm({ config, mode }) {
  const { vrNo } = useParams()
  const isEdit = mode === 'edit'
  const navigate = useNavigate()
  const { user, financialYear } = useAuth()
  const { showSuccess, showError } = useToast()
  const { fyCode, fyName } = useSessionFy()
  const payConfig = useMemo(() => getPaymentVoucherConfig(config.ttCode), [config.ttCode])
  const routes = useMemo(() => getVoucherRoutes(config.slug), [config.slug])
  const service = useMemo(() => getVoucherService(config), [config])
  const {
    printOpen,
    printLoading,
    printVoucher,
    closePrint,
    openPrintFromData,
  } = useVoucherPrint(config)

  const { header, lines: loadedLines, loading, error } = useVoucher(
    config,
    isEdit ? vrNo : null,
    fyCode
  )

  const {
    currencies,
    departments,
    employees,
    accounts,
    loading: lookupsLoading,
    accountsLoading,
    accountsError,
    departmentsError,
    employeesError,
    refreshAccounts,
    refreshDeptEmp,
    deptEmpLoading,
  } = useAjvLookups()

  const [formData, setFormData] = useState(() => {
    const h = emptyVoucherHeader(config, { fyCode, financialYear })
    const d = h.VrDate || getDefaultVoucherDate(financialYear)
    return { ...h, DocDate: d, DueDate: d }
  })
  const [topLine, setTopLine] = useState(() => emptyTopDetailLine())
  const [gridLines, setGridLines] = useState([])
  const [errors, setErrors] = useState({})
  const [topErrors, setTopErrors] = useState({})
  const [lineErrors, setLineErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [dirty, setDirty] = useState(false)
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false)
  const [pendingNav, setPendingNav] = useState(null)
  const [showAnotherConfirm, setShowAnotherConfirm] = useState(false)
  const [lockedOnEntry, setLockedOnEntry] = useState(false)
  const [showLockedModal, setShowLockedModal] = useState(false)

  const accountOptions = useMemo(() => {
    const map = new Map(accounts.map((a) => [Number(a.code), a]))
    ;[topLine, ...gridLines].forEach((line) => {
      const code = Number(line.GLCL4Code) || 0
      if (!code) return
      const fromList = map.get(code)
      const name = line.GLCL4Name || fromList?.name || ''
      const abbr = line.GLCL4Abbr || fromList?.abbr || ''
      map.set(code, {
        code,
        name,
        abbr,
        label: fromList?.label || formatAccountLabel(code, name, abbr),
        glcl3Type: fromList?.glcl3Type || '',
      })
    })
    return [...map.values()].sort((a, b) => a.code - b.code)
  }, [accounts, topLine, gridLines])

  const headerAccountOptions = useMemo(
    () => filterAccountsByGlcl3Type(accountOptions, payConfig.headerAccountGlcl3Type),
    [accountOptions, payConfig.headerAccountGlcl3Type]
  )

  useEffect(() => {
    if (!currencies.length || isEdit) return
    setFormData((prev) => {
      const currentCode = Number(prev.CurCode) || 0
      const hasCurrent = currencies.some((c) => c.code === currentCode)
      if (hasCurrent) return prev
      const base =
        currencies.find((c) => c.code === BASE_CURRENCY_CODE) || currencies[0]
      if (!base) return prev
      return {
        ...prev,
        CurCode: base.code,
        CurName: base.name,
        ExRate: base.exRate ?? prev.ExRate,
      }
    })
  }, [currencies, isEdit])

  useEffect(() => {
    if (fyCode) {
      setFormData((prev) => ({ ...prev, FYCode: fyCode }))
    }
  }, [fyCode])

  useEffect(() => {
    if (isEdit && header) {
      const locked = Boolean(header.IsLocked)
      setLockedOnEntry(locked)
      if (locked) setShowLockedModal(true)
      setFormData(normalizeVoucherHeader({ ...header, FYCode: fyCode || header.FYCode }, config))
      const split = splitPaymentVoucherLines(loadedLines)
      setTopLine(split.topLine)
      setGridLines(split.gridLines)
      setDirty(false)
    }
  }, [isEdit, header, loadedLines, fyCode, config])

  useEffect(() => {
    if (isEdit || !headerAccountOptions.length) return
    setTopLine((prev) => {
      if (Number(prev.GLCL4Code)) return prev
      const first = headerAccountOptions[0]
      return {
        ...prev,
        GLCL4Code: first.code,
        GLCL4Name: first.name,
        GLCL4Abbr: first.abbr,
      }
    })
  }, [headerAccountOptions, isEdit])

  useEffect(() => {
    if (!gridLines.length && !topLine.GLCL4Code) return
    if (!accounts.length && !departments.length && !employees.length) return

    setTopLine((prev) => {
      const [enriched] = enrichVoucherLinesFromLookups([prev], {
        accounts,
        departments,
        employees,
      })
      return enriched !== prev ? enriched : prev
    })
    setGridLines((prev) => {
      const enriched = enrichVoucherLinesFromLookups(prev, {
        accounts,
        departments,
        employees,
      })
      const changed = enriched.some((row, i) => row !== prev[i])
      return changed ? enriched : prev
    })
  }, [accounts, departments, employees, gridLines.length, topLine.GLCL4Code])

  const resetForm = useCallback(() => {
    const h = emptyVoucherHeader(config, { fyCode, financialYear })
    const d = h.VrDate || getDefaultVoucherDate(financialYear)
    setFormData({ ...h, FYCode: fyCode || h.FYCode, DocDate: d, DueDate: d })
    setTopLine(emptyTopDetailLine())
    setGridLines([])
    setErrors({})
    setTopErrors({})
    setLineErrors({})
    setDirty(false)
  }, [config, fyCode, financialYear])

  const handleFieldChange = (name, value) => {
    setFormData((prev) => {
      const next = { ...prev, [name]: value }
      if (name === 'DocNo' && !String(value).trim()) next.DocDate = ''
      if (name === 'DocDate' && (value === '0001-01-01' || !value)) next.DocDate = ''
      return next
    })
    setErrors((prev) => {
      const next = { ...prev, [name]: undefined }
      if (name === 'DocNo' && !String(value).trim()) next.DocDate = undefined
      return next
    })
    setDirty(true)
  }

  const handleTopLineChange = (next) => {
    setTopLine(next)
    setTopErrors({})
    setDirty(true)
  }

  const handleGridChange = (next) => {
    setGridLines(next)
    setLineErrors({})
    setDirty(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    const docNo = formData.DocNo?.trim() || ''
    const docDate = docNo ? formData.DocDate?.trim() || '' : ''
    const headerPayload = {
      ...formData,
      FYCode: fyCode || formData.FYCode,
      DocNo: docNo,
      DocDate: docDate,
    }

    const headerErrors = validateVoucherHeader(headerPayload, financialYear)
    const topLineErrors = validateTopDetailLine(topLine, payConfig)
    const gridValidation = validatePaymentGridLines(gridLines, payConfig)

    if (!fyCode) {
      showError('Financial year is required. Please log in again and select an FY.')
      return
    }

    const hasGridErrors = Object.keys(gridValidation).length > 0
    if (
      Object.keys(headerErrors).length > 0 ||
      Object.keys(topLineErrors).length > 0 ||
      hasGridErrors
    ) {
      setErrors(headerErrors)
      setTopErrors(topLineErrors)
      if (hasGridErrors && gridValidation._form) {
        showError(gridValidation._form)
      } else {
        setLineErrors(gridValidation)
      }
      showError('Please fix validation errors before saving')
      return
    }

    let saveLines
    try {
      saveLines = buildPaymentVoucherSaveLines(topLine, gridLines, config.ttCode)
    } catch (err) {
      showError(err.message || 'Invalid voucher lines')
      return
    }

    setSubmitting(true)
    try {
      if (isEdit) {
        await service.update(headerPayload, saveLines, user, fyCode)
        showSuccess(`${config.label} updated successfully`)
        setDirty(false)
        navigate(routes.list)
      } else {
        await service.create(headerPayload, saveLines, user, fyCode)
        showSuccess(`${config.label} created successfully`)
        setDirty(false)
        setShowAnotherConfirm(true)
      }
    } catch (err) {
      showError(getApiErrorMessage(err, `Failed to save ${config.label.toLowerCase()}`))
    } finally {
      setSubmitting(false)
    }
  }

  const handleBack = useCallback((e) => {
    e?.preventDefault?.()
    setPendingNav(routes.list)
    setShowLeaveConfirm(true)
  }, [routes.list])

  const handlePrint = useCallback(() => {
    try {
      const saveLines = buildPaymentVoucherSaveLines(topLine, gridLines, config.ttCode)
      openPrintFromData(formData, saveLines)
    } catch {
      openPrintFromData(formData, [...gridLines])
    }
  }, [formData, topLine, gridLines, config.ttCode, openPrintFromData])

  const pageTitle = isEdit
    ? `Edit ${config.shortLabel} - ${config.label}`
    : `${config.shortLabel} - ${config.label} - Add`

  if (isEdit && loading) return <PageLoader message={`Loading ${config.label.toLowerCase()}...`} />
  if (isEdit && error) return <PageError message={error} />
  if (isEdit && lockedOnEntry) {
    return (
      <div className="page page--ajv">
        <ConfirmModal
          isOpen={showLockedModal}
          title="Voucher Locked"
          message="This voucher is locked and cannot be edited."
          confirmLabel="OK"
          alertOnly
          onConfirm={() => {
            setShowLockedModal(false)
            navigate(routes.list)
          }}
          onCancel={() => {
            setShowLockedModal(false)
            navigate(routes.list)
          }}
        />
      </div>
    )
  }

  return (
    <div className="page page--ajv">
      <header className="page__header page__header--row">
        <div>
          <h1>{pageTitle}</h1>
          {fyName && <p className="page__subtitle">Financial Year {fyName}</p>}
        </div>
        <div className="page__header-actions">
          {isEdit && Number(formData.VrNo) > 0 && (
            <Button
              type="button"
              variant="ghost"
              onClick={handlePrint}
              disabled={!gridLines.length}
            >
              Print
            </Button>
          )}
          <button type="button" className="btn btn--ghost" onClick={handleBack}>
            Back
          </button>
        </div>
      </header>

      {lookupsLoading && <div className="alert alert--info">Loading dropdown data...</div>}
      {accountsError && (
        <div className="alert alert--error">
          GL accounts failed to load: {accountsError}
        </div>
      )}

      <form id={`${config.slug}-form`} onSubmit={handleSubmit} className="form-card">
        <VoucherFormFields
          formData={formData}
          errors={errors}
          onChange={handleFieldChange}
          currencyOptions={currencies}
          currencyLoading={lookupsLoading}
          sectionTitle="Voucher Detail"
        />

        <section className="form-section form-section--ajv-panel form-section--ajv-detail">
          <h2 className="form-section__title form-section__title--reverse">Detail</h2>
          <VoucherTopDetailRow
            line={topLine}
            onChange={handleTopLineChange}
            accountOptions={headerAccountOptions}
            departmentOptions={departments}
            employeeOptions={employees}
            loading={lookupsLoading || accountsLoading}
            accountLabel={payConfig.headerAccountLabel}
            errors={topErrors}
          />
          <VoucherLineGrid
            lines={gridLines}
            onChange={handleGridChange}
            accountOptions={accountOptions}
            departmentOptions={departments}
            employeeOptions={employees}
            lookupsLoading={lookupsLoading}
            accountsLoading={accountsLoading}
            accountsError={accountsError}
            onRetryAccounts={refreshAccounts}
            departmentsError={departmentsError}
            employeesError={employeesError}
            deptEmpLoading={deptEmpLoading}
            onRetryDeptEmp={refreshDeptEmp}
            lineErrors={lineErrors}
            amountEntry={payConfig.amountEntry}
            embedded
            defaultPageSize={20}
          />
        </section>

        <section className="form-section form-section--ajv-panel">
          <h2 className="form-section__title form-section__title--reverse">Remarks &amp; Checks</h2>
          <div className="user-form__grid user-form__grid--single">
            <div className="form-field">
              <label htmlFor="Remarks" className="form-field__label">
                Remarks
              </label>
              <textarea
                id="Remarks"
                name="Remarks"
                className="form-field__input"
                rows={3}
                value={formData.Remarks}
                onChange={(e) => handleFieldChange('Remarks', e.target.value)}
              />
            </div>
          </div>
          <div className="user-form__checkboxes">
            <label className="checkbox-field">
              <input
                type="checkbox"
                checked={Boolean(formData.IsLocked)}
                onChange={(e) => handleFieldChange('IsLocked', e.target.checked)}
              />
              Lock
            </label>
            <label className="checkbox-field">
              <input
                type="checkbox"
                checked={Boolean(formData.IsPosted)}
                onChange={(e) => handleFieldChange('IsPosted', e.target.checked)}
              />
              Post
            </label>
          </div>
        </section>

        <div className="form-card__actions">
          <button type="button" className="btn btn--ghost" onClick={handleBack}>
            Back
          </button>
          <Button type="submit" className="btn--success" loading={submitting}>
            {submitting ? 'Please Wait...' : 'Save'}
          </Button>
        </div>
      </form>

      <ConfirmModal
        isOpen={showLeaveConfirm}
        title="Go Back"
        message="Are you sure to go back?"
        confirmLabel="Yes"
        cancelLabel="No"
        onConfirm={() => {
          setShowLeaveConfirm(false)
          setDirty(false)
          navigate(pendingNav || routes.list)
        }}
        onCancel={() => setShowLeaveConfirm(false)}
      />

      <ConfirmModal
        isOpen={showAnotherConfirm}
        title="Document Saved"
        message={`Are you want to add another document of ${config.shortLabel} - ${config.label}?`}
        confirmLabel="Yes"
        cancelLabel="No"
        onConfirm={() => {
          setShowAnotherConfirm(false)
          resetForm()
          if (headerAccountOptions.length) {
            const first = headerAccountOptions[0]
            setTopLine({
              ...emptyTopDetailLine(),
              GLCL4Code: first.code,
              GLCL4Name: first.name,
              GLCL4Abbr: first.abbr,
            })
          }
        }}
        onCancel={() => {
          setShowAnotherConfirm(false)
          navigate(routes.list)
        }}
      />

      <ReportPrintModal
        isOpen={printOpen}
        title={`${config.shortLabel} — ${printVoucher.header?.VrNoF || formData.VrNoF || 'Voucher'}`}
        printElementId="voucher-print"
        printDisabled={printLoading || !printVoucher.header}
        onPrintError={showError}
        onClose={closePrint}
      >
        {printLoading && <PageLoader message="Loading voucher..." />}
        {!printLoading && printVoucher.header && (
          <VoucherPrintView
            header={printVoucher.header}
            lines={printVoucher.lines}
            config={config}
          />
        )}
      </ReportPrintModal>
    </div>
  )
}
