import { Link, useParams } from 'react-router-dom'
import { useGrade } from '../../hooks/useGrades'
import { ROUTES, gradeRoutes } from '../../constants/routes'
import { GradeFormFields } from './GradeFormFields'
import { PageLoader, PageError } from '../../components/common/PageState'
import Button from '../../components/common/Button'
import { formatText } from '../../utils/formatters'

/**
 * Grade detail view — read-only form controls, no Save button.
 *
 * View flow:
 *   /setups/grades/view/:id → useGrade → GettSTI_IMGradeByCodeAsync
 */
export default function GradeDetails() {
  const { id } = useParams()
  const { grade, loading, error } = useGrade(id)

  if (loading) return <PageLoader message="Loading grade..." />
  if (error) return <PageError message={error} />

  return (
    <div className="page">
      <header className="page__header page__header--row">
        <div>
          <h1>Grade Details</h1>
          <p>{formatText(grade.GradeName)}</p>
        </div>
        <div className="page__header-actions">
          <Link to={ROUTES.GRADES} className="btn btn--ghost">
            Back to List
          </Link>
          {grade.IsLocked ? (
            <span
              className="btn btn--primary btn--disabled"
              aria-disabled="true"
              title="This grade is locked and cannot be edited"
            >
              Edit Grade
            </span>
          ) : (
            <Link to={gradeRoutes.edit(grade.GradeCode)}>
              <Button>Edit Grade</Button>
            </Link>
          )}
        </div>
      </header>

      <div className="form-card">
        <GradeFormFields
          formData={grade}
          errors={{}}
          onChange={() => {}}
          readOnly
        />
      </div>
    </div>
  )
}
