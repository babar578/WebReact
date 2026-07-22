import { Link, useParams } from 'react-router-dom'
import { useDepartment } from '../../hooks/useDepartments'
import { ROUTES, departmentRoutes } from '../../constants/routes'
import { DepartmentFormFields } from './DepartmentFormFields'
import { PageLoader, PageError } from '../../components/common/PageState'
import Button from '../../components/common/Button'
import { formatText } from '../../utils/formatters'

/**
 * Department detail view — read-only form controls, no Save button.
 *
 * View flow:
 *   /setups/departments/view/:id → useDepartment → GettST_DeptByCodeAsync
 */
export default function DepartmentDetails() {
  const { id } = useParams()
  const { department, loading, error } = useDepartment(id)

  if (loading) return <PageLoader message="Loading department..." />
  if (error) return <PageError message={error} />

  return (
    <div className="page">
      <header className="page__header page__header--row">
        <div>
          <h1>Department Details</h1>
          <p>{formatText(department.DeptName)}</p>
        </div>
        <div className="page__header-actions">
          <Link to={ROUTES.DEPARTMENTS} className="btn btn--ghost">
            Back to List
          </Link>
          {department.IsLocked ? (
            <span
              className="btn btn--primary btn--disabled"
              aria-disabled="true"
              title="This department is locked and cannot be edited"
            >
              Edit Department
            </span>
          ) : (
            <Link to={departmentRoutes.edit(department.DeptCode)}>
              <Button>Edit Department</Button>
            </Link>
          )}
        </div>
      </header>

      <div className="form-card">
        <DepartmentFormFields
          formData={department}
          errors={{}}
          onChange={() => {}}
          readOnly
        />
      </div>
    </div>
  )
}
