import { useMemo } from 'react'
import Button from '../../components/common/Button'
import LookupCombobox from '../../components/common/LookupCombobox'
import { getFyDateRange } from '../../utils/fyDates'

const ALL_GLCL3_OPTION = { code: 0, name: '', abbr: '', label: 'All' }
const ALL_ACCOUNT_OPTION = { code: 0, name: '', abbr: '', label: 'All accounts' }

function filterGlcl3Options(options, criteria) {
  return options.filter((opt) => {
    if (criteria.GLCL1Code > 0 && opt.glcl1Code > 0 && opt.glcl1Code !== criteria.GLCL1Code) {
      return false
    }
    if (criteria.GLCL2Code > 0 && opt.glcl2Code > 0 && opt.glcl2Code !== criteria.GLCL2Code) {
      return false
    }
    if (criteria.AccType && opt.glcl1Type && opt.glcl1Type !== criteria.AccType) {
      return false
    }
    return true
  })
}

function filterAccountOptions(options, criteria) {
  return options.filter((opt) => {
    if (criteria.GLCL3Code > 0 && opt.glcl3Code > 0 && opt.glcl3Code !== criteria.GLCL3Code) {
      return false
    }
    if (criteria.GLCL1Code > 0 && opt.glcl1Code > 0 && opt.glcl1Code !== criteria.GLCL1Code) {
      return false
    }
    if (criteria.GLCL2Code > 0 && opt.glcl2Code > 0 && opt.glcl2Code !== criteria.GLCL2Code) {
      return false
    }
    if (criteria.AccType && opt.glcl1Type && opt.glcl1Type !== criteria.AccType) {
      return false
    }
    return true
  })
}

/**
 * Reusable criteria form for Account Ledger and Trial Balance reports.
 * Also exported as AccountReportCriteriaForm.
 */
export default function AccountReportCriteriaForm({
  criteria,
  errors = {},
  financialYear,
  accounts = [],
  currencies = [],
  glcl1Options = [],
  glcl2Options = [],
  glcl3Options = [],
  accountTypes = [],
  accountsLoading = false,
  currenciesLoading = false,
  coaLoading = false,
  glcl3Loading = false,
  accountsError = null,
  currenciesError = null,
  coaError = null,
  glcl3Error = null,
  lookupsLoading = false,
  glcl3DisplayName = '',
  accountDisplayName = '',
  requireAccount = true,
  loading = false,
  onChange,
  onGlcl3NameChange,
  onAccountNameChange,
  onRun,
}) {
  const { start: fyMin, end: fyMax } = getFyDateRange(financialYear)

  const filteredGlcl3Options = useMemo(
    () => filterGlcl3Options(glcl3Options, criteria),
    [glcl3Options, criteria]
  )

  const filteredAccounts = useMemo(
    () => filterAccountOptions(accounts, criteria),
    [accounts, criteria]
  )

  const glcl3ComboboxOptions = useMemo(
    () => [ALL_GLCL3_OPTION, ...filteredGlcl3Options],
    [filteredGlcl3Options]
  )

  const accountComboboxOptions = useMemo(
    () => [ALL_ACCOUNT_OPTION, ...filteredAccounts],
    [filteredAccounts]
  )

  return (
    <div className="report-criteria">
      <div className="report-criteria__grid">
        <label className="form-field">
          <span className="form-field__label">Date From</span>
          <input
            type="date"
            className={`form-field__input ${errors.DateFrom ? 'form-field__input--error' : ''}`}
            value={criteria.DateFrom}
            min={fyMin}
            max={fyMax}
            onChange={(e) => onChange('DateFrom', e.target.value)}
          />
          {errors.DateFrom && <span className="form-field__error">{errors.DateFrom}</span>}
        </label>

        <label className="form-field">
          <span className="form-field__label">Date To</span>
          <input
            type="date"
            className={`form-field__input ${errors.DateTo ? 'form-field__input--error' : ''}`}
            value={criteria.DateTo}
            min={fyMin}
            max={fyMax}
            onChange={(e) => onChange('DateTo', e.target.value)}
          />
          {errors.DateTo && <span className="form-field__error">{errors.DateTo}</span>}
        </label>

        <div className="form-field report-criteria__currency">
          <LookupCombobox
            label="Currency"
            name="CurCode"
            value={criteria.CurCode}
            options={currencies}
            loading={currenciesLoading}
            required
            error={errors.CurCode}
            placeholder="Select currency..."
            emptyLabel={currenciesError ? 'Currencies unavailable' : 'No currencies found'}
            searchPlaceholder="Search currency (code / name)..."
            onSelect={({ code }) => onChange('CurCode', code)}
          />
          {currenciesError && <span className="form-field__error">{currenciesError}</span>}
        </div>

        <label className="form-field">
          <span className="form-field__label">COA Level I</span>
          <select
            className="form-field__input"
            value={criteria.GLCL1Code}
            disabled={coaLoading}
            onChange={(e) => onChange('GLCL1Code', Number(e.target.value))}
          >
            <option value={0}>All</option>
            {glcl1Options.map((opt) => (
              <option key={opt.code} value={opt.code}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>

        <label className="form-field">
          <span className="form-field__label">COA Level II</span>
          <select
            className="form-field__input"
            value={criteria.GLCL2Code}
            disabled={coaLoading}
            onChange={(e) => onChange('GLCL2Code', Number(e.target.value))}
          >
            <option value={0}>All</option>
            {glcl2Options.map((opt) => (
              <option key={opt.code} value={opt.code}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>

        <label className="form-field">
          <span className="form-field__label">Account Type</span>
          <select
            className="form-field__input"
            value={criteria.AccType}
            disabled={coaLoading}
            onChange={(e) => onChange('AccType', e.target.value)}
          >
            <option value="">All</option>
            {accountTypes.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </label>

        <div className="report-criteria__lookups">
          <LookupCombobox
            label="COA Level III"
            name="GLCL3Code"
            value={criteria.GLCL3Code}
            displayName={glcl3DisplayName}
            options={glcl3ComboboxOptions}
            loading={glcl3Loading}
            placeholder="Select level 3..."
            emptyLabel={glcl3Error ? 'Level III unavailable' : 'No level 3 accounts found'}
            searchPlaceholder="Search level 3 (code / name)..."
            onSelect={({ code, name }) => {
              onChange('GLCL3Code', code)
              onGlcl3NameChange?.(name)
            }}
          />

          <LookupCombobox
            label="COA Level IV (Account)"
            name="AccCode"
            value={criteria.AccCode}
            displayName={accountDisplayName}
            options={accountComboboxOptions}
            loading={accountsLoading}
            required={requireAccount}
            error={errors.AccCode}
            placeholder="Select account..."
            emptyLabel={accountsError ? 'Accounts unavailable' : 'No accounts found'}
            searchPlaceholder="Search account (code / name)..."
            onSelect={({ code, name }) => {
              onChange('AccCode', code)
              onAccountNameChange?.(name)
            }}
          />
        </div>
        {glcl3Error && (
          <p className="form-field__error report-criteria__lookup-error">{glcl3Error}</p>
        )}
        {accountsError && (
          <p className="form-field__error report-criteria__lookup-error">{accountsError}</p>
        )}
      </div>

      {coaError && <p className="form-field__error">{coaError}</p>}

      <div className="report-criteria__actions">
        <Button type="button" onClick={onRun} disabled={loading || lookupsLoading}>
          {loading ? 'Running…' : 'Show Report'}
        </Button>
      </div>
    </div>
  )
}

export { AccountReportCriteriaForm as ReportCriteriaFields }
