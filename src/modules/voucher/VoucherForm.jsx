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
import {
  emptyVoucherHeader,
  normalizeVoucherHeader,
  sumLineAmounts,
  BASE_CURRENCY_CODE,
  enrichVoucherLinesFromLookups,
  formatAccountLabel,
} from '../../models/VoucherModel'
import Button from '../../components/common/Button'
import ConfirmModal from '../../components/common/ConfirmModal'
import { PageLoader, PageError } from '../../components/common/PageState'
import ReportPrintModal from '../reports/components/ReportPrintModal'
import VoucherPrintView from '../reports/components/VoucherPrintView'
import VoucherFormFields, { validateVoucherHeader } from './VoucherFormFields'
import VoucherLineGrid, { validateVoucherLines } from './VoucherLineGrid'
import { getApiErrorMessage } from '../../utils/apiError'

/**
 * GL voucher Add / Edit — shared by AJV, BPV, BRV, CPV, CRV, OJV.
 * @param {{ config: import('../../constants/voucherRegistry').VoucherTypeConfig, mode: 'create'|'edit' }} props
 */
export default function VoucherForm({ config, mode }) {
  const { vrNo } = useParams()
  const isEdit = mode === 'edit'
  const navigate = useNavigate()
  const { user, financialYear } = useAuth()
  const { showSuccess, showError, showInfo } = useToast()
  const { fyCode, fyName } = useSessionFy()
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
    currencyError,
    departmentsError,
    employeesError,
    accountsError,
    refreshAccounts,
    refreshDeptEmp,
    deptEmpLoading,
  } = useAjvLookups()

  const [formData, setFormData] = useState(() =>
    emptyVoucherHeader(config, { fyCode, financialYear })
  )
  const [lines, setLines] = useState([])
  const [errors, setErrors] = useState({})
  const [lineErrors, setLineErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [dirty, setDirty] = useState(false)
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false)
  const [pendingNav, setPendingNav] = useState(null)
  /** True only when voucher was already locked in DB — not when user checks Locked on the form */
  const [lockedOnEntry, setLockedOnEntry] = useState(false)
  const [showLockedModal, setShowLockedModal] = useState(false)
  const openedAtRef = useRef(new Date())
  const statusToastShownRef = useRef(false)

  const accountOptions = useMemo(() => {
    const map = new Map(accounts.map((a) => [Number(a.code), a]))
    lines.forEach((line) => {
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
      })
    })
    return [...map.values()].sort((a, b) => a.code - b.code)
  }, [accounts, lines])

  useEffect(() => {
    if (currencyError) {
      showError(`Currency list failed: ${currencyError}`)
    }
  }, [currencyError, showError])

  /** Opening status — toast once when lookups have finished loading */
  useEffect(() => {
    if (statusToastShownRef.current) return
    if (lookupsLoading || accountsLoading) return
    if (isEdit && loading) return

    const fyLabel =
      financialYear?.fyName ||
      financialYear?.FYName ||
      fyName ||
      (fyCode ? String(fyCode) : '')

    const lines = [
      `Screen opened at ${openedAtRef.current.toLocaleString()}`,
      currencies.length > 0
        ? `${currencies.length} currencies loaded from GET /tST_Curs/GettST_CurAsync`
        : 'Currency list not loaded',
      fyLabel
        ? `Dates must fall within financial year ${fyLabel}.`
        : null,
      accountOptions.length > 0
        ? `${accountOptions.length} accounts loaded from GET /tSTG_GLCL4/GettSTG_GLCL4Async`
        : accountsError
          ? 'GL accounts failed to load'
          : 'GL accounts not loaded',
      departments.length > 0
        ? `${departments.length} departments loaded from GET /tST_Depts/GettST_DeptAsync`
        : departmentsError
          ? 'Departments failed to load'
          : null,
      employees.length > 0
        ? `${employees.length} employees loaded from GET /tST_Emps/GettST_EmpAsync`
        : employeesError
          ? 'Employees failed to load'
          : null,
    ].filter(Boolean)

    showInfo(lines.join('\n'), { duration: 10000 })
    statusToastShownRef.current = true
  }, [
    lookupsLoading,
    accountsLoading,
    loading,
    isEdit,
    currencies.length,
    accountOptions.length,
    accountsError,
    departments.length,
    departmentsError,
    employees.length,
    employeesError,
    financialYear,
    fyName,
    fyCode,
    showInfo,
  ])

  /** When currencies load, sync CurCode / ExRate if default is missing from list */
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

  /** Keep FYCode in sync with localStorage / login selection */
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
      setLines(loadedLines)
      setDirty(false)
    }
  }, [isEdit, header, loadedLines, fyCode])

  /** Resolve account / dept / emp descriptions once lookups are available */
  useEffect(() => {
    if (!lines.length) return
    if (!accounts.length && !departments.length && !employees.length) return

    setLines((prev) => {
      const enriched = enrichVoucherLinesFromLookups(prev, {
        accounts,
        departments,
        employees,
      })
      const changed = enriched.some((row, i) => row !== prev[i])
      return changed ? enriched : prev
    })
  }, [accounts, departments, employees, lines.length])

  useEffect(() => {
    if (!isEdit) setLockedOnEntry(false)
  }, [isEdit])

  const handleFieldChange = (name, value) => {
    setFormData((prev) => {
      const next = { ...prev, [name]: value }
      if (name === 'DocNo' && !String(value).trim()) {
        next.DocDate = ''
      }
      if (name === 'DocDate' && (value === '0001-01-01' || !value)) {
        next.DocDate = ''
      }
      return next
    })
    setErrors((prev) => {
      const next = { ...prev, [name]: undefined }
      if (name === 'DocNo' && !String(value).trim()) {
        next.DocDate = undefined
      }
      return next
    })
    setDirty(true)
  }

  const handleLinesChange = (nextLines) => {
    setLines(nextLines)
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
    const linesValidation = validateVoucherLines(lines)
    const { balanced } = sumLineAmounts(lines)

    if (!fyCode) {
      showError('Financial year is required. Please log in again and select an FY.')
      return
    }

    if (!balanced) {
      showError('Debit and credit totals must match before saving')
      return
    }

    const hasLineErrors = Object.keys(linesValidation).length > 0
    if (Object.keys(headerErrors).length > 0 || hasLineErrors) {
      setErrors(headerErrors)
      if (hasLineErrors && linesValidation._form) {
        showError(linesValidation._form)
      } else {
        setLineErrors(linesValidation)
      }
      showError('Please fix validation errors before saving')
      return
    }

    setSubmitting(true)
    try {
      if (isEdit) {
        await service.update(headerPayload, lines, user, fyCode)
        showSuccess(`${config.label} updated successfully`)
      } else {
        await service.create(headerPayload, lines, user, fyCode)
        showSuccess(`${config.label} created successfully`)
      }
      setDirty(false)
      navigate(routes.list)
    } catch (err) {
      showError(getApiErrorMessage(err, `Failed to save ${config.label.toLowerCase()}`))
    } finally {
      setSubmitting(false)
    }
  }

  const handleBack = useCallback(
    (e) => {
      if (dirty) {
        e?.preventDefault?.()
        setPendingNav(routes.list)
        setShowLeaveConfirm(true)
        return false
      }
      navigate(routes.list)
    },
    [dirty, navigate, routes.list]
  )

  const handlePrint = useCallback(() => {
    openPrintFromData(formData, lines)
  }, [formData, lines, openPrintFromData])

  const handleLockedDismiss = useCallback(() => {
    setShowLockedModal(false)
    navigate(routes.list)
  }, [navigate, routes.list])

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
          onConfirm={handleLockedDismiss}
          onCancel={handleLockedDismiss}
        />
      </div>
    )
  }

  return (
    <div className="page page--ajv">
      <header className="page__header page__header--row">
        <div>
          <h1>{isEdit ? `Edit ${config.label}` : `New ${config.label}`}</h1>
        </div>
        <div className="page__header-actions">
          {isEdit && Number(formData.VrNo) > 0 && (
            <Button type="button" variant="ghost" onClick={handlePrint} disabled={!lines.length}>
              Print
            </Button>
          )}
          <button type="button" className="btn btn--ghost" onClick={handleBack}>
            Back
          </button>
        </div>
      </header>

      {lookupsLoading && <div className="alert alert--info">Loading dropdown data...</div>}
      {currencyError && (
        <div className="alert alert--error">
          Currency list failed to load: {currencyError}. Check API /tST_Curs/GettST_CurAsync
        </div>
      )}
      {!lookupsLoading && !currencyError && currencies.length === 0 && (
        <div className="alert alert--error">
          No currencies returned from GET /tST_Curs/GettST_CurAsync. Add currencies in Setup
          first.
        </div>
      )}

      <form id={`${config.slug}-form`} onSubmit={handleSubmit} className="form-card">
        <VoucherFormFields
          formData={formData}
          errors={errors}
          onChange={handleFieldChange}
          currencyOptions={currencies}
          currencyLoading={lookupsLoading}
        />

        <VoucherLineGrid
          lines={lines}
          onChange={handleLinesChange}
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
        />

        <section className="form-section">
          <h2 className="form-section__title">Remarks</h2>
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
              Locked
            </label>
            <label className="checkbox-field">
              <input
                type="checkbox"
                checked={Boolean(formData.IsPosted)}
                onChange={(e) => handleFieldChange('IsPosted', e.target.checked)}
              />
              Posted
            </label>
          </div>
        </section>

        <div className="form-card__actions">
          <button type="button" className="btn btn--ghost" onClick={handleBack}>
            Back
          </button>
          <Button type="submit" loading={submitting}>
            Save Voucher
          </Button>
        </div>
      </form>

      <ConfirmModal
        isOpen={showLeaveConfirm}
        title="Unsaved Changes"
        message="You have unsaved changes. Leave without saving?"
        confirmLabel="Leave"
        cancelLabel="Stay"
        onConfirm={() => {
          setShowLeaveConfirm(false)
          setDirty(false)
          navigate(pendingNav || routes.list)
        }}
        onCancel={() => setShowLeaveConfirm(false)}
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
