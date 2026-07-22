import LookupCombobox from '../../components/common/LookupCombobox'
import FormField from '../../components/common/FormField'

/**
 * Payment/receipt voucher top detail line (IsVHL=1) — bank or cash account row.
 */
export default function VoucherTopDetailRow({
  line,
  onChange,
  accountOptions = [],
  departmentOptions = [],
  employeeOptions = [],
  loading = false,
  accountLabel = 'Account',
  errors = {},
  readOnly = false,
}) {
  const patch = (updates) => onChange({ ...line, ...updates })

  return (
    <div className="voucher-top-detail user-form__grid user-form__grid--ajv-row2">
      <LookupCombobox
        label={accountLabel}
        name="topGLCL4Code"
        value={line.GLCL4Code}
        options={accountOptions}
        loading={loading}
        readOnly={readOnly}
        required
        error={errors.GLCL4Code}
        displayName={line.GLCL4Name}
        placeholder={`Select ${accountLabel.toLowerCase()}...`}
        searchPlaceholder="Search account (code / name)..."
        onSelect={({ code, name, option }) => {
          patch({
            GLCL4Code: code,
            GLCL4Name: name || '',
            GLCL4Abbr: option?.abbr || '',
          })
        }}
      />
      <FormField
        label="Narration"
        name="topNarration"
        value={line.Narration}
        onChange={(e) => patch({ Narration: e.target.value })}
        disabled={readOnly}
      />
      <LookupCombobox
        label="Department"
        name="topDeptCode"
        value={line.DeptCode}
        options={departmentOptions}
        loading={loading}
        readOnly={readOnly}
        displayName={line.DeptName}
        placeholder="Select department..."
        searchPlaceholder="Search department..."
        onSelect={({ code, name }) => patch({ DeptCode: code, DeptName: name || '' })}
      />
      <LookupCombobox
        label="Employee"
        name="topEmpCode"
        value={line.EmpCode}
        options={employeeOptions}
        loading={loading}
        readOnly={readOnly}
        displayName={line.EmpName}
        placeholder="Select employee..."
        searchPlaceholder="Search employee..."
        onSelect={({ code, name }) => patch({ EmpCode: code, EmpName: name || '' })}
      />
    </div>
  )
}
