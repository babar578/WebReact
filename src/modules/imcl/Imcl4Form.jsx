import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useImcl4 } from '../../hooks/useImcl4'
import { useImcl1List } from '../../hooks/useImcl1'
import { useImcl2List } from '../../hooks/useImcl2'
import { useImcl3List } from '../../hooks/useImcl3'
import { useGroups } from '../../hooks/useGroups'
import { useUnits } from '../../hooks/useUnits'
import { useTypes } from '../../hooks/useTypes'
import { useTaxes } from '../../hooks/useTaxes'
import { useShops } from '../../hooks/useShops'
import { emptyImcl4, imcl4Service, normalizeImcl4 } from '../../services/imcl4Service'
import { groupLookupService } from '../../services/groupLookupService'
import { unitLookupService } from '../../services/unitLookupService'
import { typeLookupService } from '../../services/typeLookupService'
import { taxLookupService } from '../../services/taxLookupService'
import { shopLookupService } from '../../services/shopLookupService'
import { useAuth } from '../../context/AuthContext'
import { ROUTES } from '../../constants/routes'
import { Imcl4FormFields, validateImcl4Form } from './Imcl4FormFields'
import Button from '../../components/common/Button'
import { PageLoader, PageError } from '../../components/common/PageState'

export default function Imcl4Form({ mode }) {
  const { id } = useParams()
  const isEdit = mode === 'edit'
  const navigate = useNavigate()
  const { user } = useAuth()
  const { row, loading, error } = useImcl4(isEdit ? id : null)
  const { rows: imcl1Options } = useImcl1List()
  const { rows: imcl2Options } = useImcl2List()
  const { rows: imcl3Options } = useImcl3List()
  const { groups, loading: groupsLoading } = useGroups()
  const { units, loading: unitsLoading } = useUnits()
  const { types, loading: typesLoading } = useTypes()
  const { taxes, loading: taxesLoading } = useTaxes()
  const { shops, loading: shopsLoading } = useShops()

  const groupOptions = useMemo(() => groupLookupService.toOptions(groups), [groups])
  const unitOptions = useMemo(() => unitLookupService.toOptions(units), [units])
  const typeOptions = useMemo(() => typeLookupService.toOptions(types), [types])
  const taxOptions = useMemo(() => taxLookupService.toOptions(taxes), [taxes])
  const storeOptions = useMemo(() => shopLookupService.toOptions(shops), [shops])

  const [formData, setFormData] = useState(emptyImcl4())
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)

  useEffect(() => {
    if (isEdit && row) setFormData(normalizeImcl4(row))
  }, [isEdit, row])

  const handleFieldChange = (nameOrPatch, value) => {
    if (typeof nameOrPatch === 'object') {
      setFormData((prev) => ({ ...prev, ...nameOrPatch }))
      setErrors((prev) => {
        const next = { ...prev }
        Object.keys(nameOrPatch).forEach((k) => { next[k] = undefined })
        return next
      })
    } else {
      setFormData((prev) => ({ ...prev, [nameOrPatch]: value }))
      setErrors((prev) => ({ ...prev, [nameOrPatch]: undefined }))
    }
    setSubmitError(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const validationErrors = validateImcl4Form(formData)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      setSubmitError('Validation errors')
      return
    }
    setSubmitting(true)
    setSubmitError(null)
    try {
      await imcl4Service.save(formData, { isForSave: !isEdit, auditUser: user })
      navigate(ROUTES.IMCL4)
    } catch (err) {
      const data = err.response?.data
      setSubmitError(Array.isArray(data) ? data.join(', ') : data || err.message || 'Failed to save')
    } finally {
      setSubmitting(false)
    }
  }

  if (isEdit && loading) return <PageLoader message="Loading item..." />
  if (isEdit && error) return <PageError message={error} />
  if (isEdit && row?.IsLocked) {
    return (
      <div className="page">
        <div className="alert alert--error">This item is locked and cannot be edited.</div>
        <Link to={ROUTES.IMCL4} className="btn btn--ghost">Back to List</Link>
      </div>
    )
  }

  return (
    <div className="page">
      <header className="page__header">
        <h1>{isEdit ? 'Edit Item - Level 4' : 'Add Item - Level 4'}</h1>
      </header>
      {submitError && <div className="alert alert--error">{submitError}</div>}
      <form onSubmit={handleSubmit} className="form-card">
        <Imcl4FormFields
          formData={formData}
          errors={errors}
          onChange={handleFieldChange}
          isEdit={isEdit}
          imcl1Options={imcl1Options}
          imcl2Options={imcl2Options}
          imcl3Options={imcl3Options}
          groupOptions={groupOptions}
          groupsLoading={groupsLoading}
          unitOptions={unitOptions}
          unitsLoading={unitsLoading}
          typeOptions={typeOptions}
          typesLoading={typesLoading}
          storeOptions={storeOptions}
          storesLoading={shopsLoading}
          taxOptions={taxOptions}
          taxesLoading={taxesLoading}
          lockParents={isEdit}
        />
        <div className="form-card__actions">
          <Link to={ROUTES.IMCL4} className="btn btn--ghost">Cancel</Link>
          <Button type="submit" loading={submitting}>{isEdit ? 'Save' : 'Add'}</Button>
        </div>
      </form>
    </div>
  )
}
