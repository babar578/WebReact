import FormField from '../../components/common/FormField'

/** Gender options — stored values M, F, X per tST_Emps API */
export const GENDER_OPTIONS = [
  { value: 'M', label: 'Male (M)' },
  { value: 'F', label: 'Female (F)' },
  { value: 'X', label: 'Other (X)' },
]

/**
 * Employee form fields — shared between Add, Edit, and read-only View.
 *
 * Layout is split into five sections per business requirements.
 * Audit fields (UName, MachID, ETime, etc.) are hidden; employeeService
 * injects audit values on save/delete.
 *
 * Department dropdown is populated from lookupService.getActiveDepartments()
 * (active departments only: isActive = true).
 */
export function EmployeeFormFields({
  formData,
  errors,
  onChange,
  readOnly = false,
  departmentOptions = [],
}) {
  const handleChange = (e) => {
    if (readOnly) return
    const { name, value, type, checked } = e.target
    onChange(name, type === 'checkbox' ? checked : value)
  }

  const handleDeptChange = (e) => {
    if (readOnly) return
    const code = Number(e.target.value)
    const dept = departmentOptions.find((d) => Number(d.DeptCode) === code)
    onChange({
      DeptCode: code,
      DeptName: dept?.DeptName || '',
    })
  }

  return (
    <div className="user-form">
      <section className="form-section">
        <h3 className="form-section__title">Basic Information</h3>
        <div className="user-form__grid">
          <FormField
            label="Employee Code"
            name="EmpCode"
            value={formData.EmpCode}
            onChange={handleChange}
            disabled
          />
          <FormField
            label="Employee No"
            name="EmpNo"
            value={formData.EmpNo}
            onChange={handleChange}
            error={errors.EmpNo}
            required
            disabled={readOnly}
          />
          <FormField
            label="Employee Name"
            name="EmpName"
            value={formData.EmpName}
            onChange={handleChange}
            error={errors.EmpName}
            required
            disabled={readOnly}
          />
          <FormField
            label="Department"
            name="DeptCode"
            as="select"
            value={formData.DeptCode || ''}
            onChange={handleDeptChange}
            error={errors.DeptCode}
            required
            disabled={readOnly}
          >
            <option value="">Select department...</option>
            {departmentOptions.map((dept) => (
              <option key={dept.DeptCode} value={dept.DeptCode}>
                {dept.DeptName}
              </option>
            ))}
          </FormField>
        </div>
      </section>

      <section className="form-section">
        <h3 className="form-section__title">Personal Information</h3>
        <div className="user-form__grid">
          <FormField
            label="Gender"
            name="Gender"
            as="select"
            value={formData.Gender}
            onChange={handleChange}
            disabled={readOnly}
          >
            <option value="">Select gender...</option>
            {GENDER_OPTIONS.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </FormField>
          <FormField
            label="Title"
            name="Title"
            value={formData.Title}
            onChange={handleChange}
            disabled={readOnly}
            placeholder="e.g. Mr, Ms, Dr"
          />
          <FormField
            label="Designation"
            name="Designation"
            value={formData.Designation}
            onChange={handleChange}
            disabled={readOnly}
          />
          <FormField
            label="CNIC Number"
            name="CNICNo"
            value={formData.CNICNo}
            onChange={handleChange}
            error={errors.CNICNo}
            required
            disabled={readOnly}
          />
          <FormField
            label="Mobile Number"
            name="MobileNo"
            value={formData.MobileNo}
            onChange={handleChange}
            error={errors.MobileNo}
            required
            disabled={readOnly}
          />
          <FormField
            label="Email"
            name="Email"
            type="email"
            value={formData.Email}
            onChange={handleChange}
            error={errors.Email}
            disabled={readOnly}
          />
        </div>
      </section>

      <section className="form-section">
        <h3 className="form-section__title">Employment Information</h3>
        <div className="user-form__grid">
          <FormField
            label="Salary"
            name="Salary"
            type="number"
            value={formData.Salary}
            onChange={handleChange}
            error={errors.Salary}
            required
            disabled={readOnly}
            placeholder="Must be greater than zero"
          />
          <FormField
            label="Joining Date"
            name="JoiningDate"
            type="date"
            value={formData.JoiningDate}
            onChange={handleChange}
            error={errors.JoiningDate}
            required
            disabled={readOnly}
          />
          <FormField
            label="Security Check"
            name="EmpSecChk"
            value={formData.EmpSecChk}
            onChange={handleChange}
            disabled={readOnly}
          />
        </div>
      </section>

      <section className="form-section">
        <h3 className="form-section__title">Address</h3>
        <div className="user-form__grid">
          <FormField
            label="Employee Address"
            name="EmpAddress"
            value={formData.EmpAddress}
            onChange={handleChange}
            disabled={readOnly}
          />
        </div>
      </section>

      <section className="form-section">
        <h3 className="form-section__title">Status</h3>
        <div className="user-form__checkboxes">
          <label className="checkbox-field">
            <input
              type="checkbox"
              name="IsActive"
              checked={formData.IsActive}
              onChange={handleChange}
              disabled={readOnly}
            />
            Is Active
          </label>
          <label className="checkbox-field">
            <input
              type="checkbox"
              name="IsLocked"
              checked={formData.IsLocked}
              onChange={handleChange}
              disabled={readOnly}
            />
            Is Locked
          </label>
        </div>
      </section>
    </div>
  )
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Client-side validation before SaveUpdatetST_EmpAsync */
export function validateEmployeeForm(formData) {
  const errors = {}
  const name = formData.EmpName?.trim() || ''

  if (!formData.EmpNo?.trim()) {
    errors.EmpNo = 'Employee No is required'
  }

  if (!name) {
    errors.EmpName = 'Employee Name is required'
  } else if (name.length < 2) {
    errors.EmpName = 'Minimum 2 characters'
  }

  if (!formData.DeptCode) {
    errors.DeptCode = 'Department is required'
  }

  if (!formData.MobileNo?.trim()) {
    errors.MobileNo = 'Mobile Number is required'
  }

  const email = formData.Email?.trim()
  if (email && !EMAIL_PATTERN.test(email)) {
    errors.Email = 'Enter a valid email address'
  }

  if (!formData.CNICNo?.trim()) {
    errors.CNICNo = 'CNIC Number is required'
  }

  const salary = Number(formData.Salary)
  if (formData.Salary === '' || formData.Salary === null || formData.Salary === undefined) {
    errors.Salary = 'Salary is required'
  } else if (Number.isNaN(salary)) {
    errors.Salary = 'Salary must be numeric'
  } else if (salary <= 0) {
    errors.Salary = 'Salary must be greater than zero'
  }

  if (!formData.JoiningDate?.trim()) {
    errors.JoiningDate = 'Joining Date is required'
  }

  return errors
}
