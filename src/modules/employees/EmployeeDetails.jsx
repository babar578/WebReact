import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useEmployee } from '../../hooks/useEmployees'
import { lookupService } from '../../services/lookupService'
import { ROUTES, employeeRoutes } from '../../constants/routes'
import { EmployeeFormFields } from './EmployeeFormFields'
import { PageLoader, PageError } from '../../components/common/PageState'
import Button from '../../components/common/Button'
import { formatText } from '../../utils/formatters'

/**
 * Employee detail view — read-only form controls, no Save button.
 *
 * View flow:
 *   /setups/employees/view/:id → useEmployee → GettST_EmpByCodeAsync
 */
export default function EmployeeDetails() {
  const { id } = useParams()
  const { employee, loading, error } = useEmployee(id)
  const [departments, setDepartments] = useState([])

  useEffect(() => {
    lookupService.getActiveDepartments().then(setDepartments).catch(() => setDepartments([]))
  }, [])

  if (loading) return <PageLoader message="Loading employee..." />
  if (error) return <PageError message={error} />

  return (
    <div className="page">
      <header className="page__header page__header--row">
        <div>
          <h1>Employee Details</h1>
          <p>{formatText(employee.EmpName)}</p>
        </div>
        <div className="page__header-actions">
          <Link to={ROUTES.EMPLOYEES} className="btn btn--ghost">
            Back to List
          </Link>
          {employee.IsLocked ? (
            <span
              className="btn btn--primary btn--disabled"
              aria-disabled="true"
              title="This employee is locked and cannot be edited"
            >
              Edit Employee
            </span>
          ) : (
            <Link to={employeeRoutes.edit(employee.EmpCode)}>
              <Button>Edit Employee</Button>
            </Link>
          )}
        </div>
      </header>

      <div className="form-card">
        <EmployeeFormFields
          formData={employee}
          errors={{}}
          onChange={() => {}}
          readOnly
          departmentOptions={departments}
        />
      </div>
    </div>
  )
}
