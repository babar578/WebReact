import { Link, useParams } from 'react-router-dom'
import { useShopParameter } from '../../hooks/useShopParameters'
import { formatBoolean, formatText } from '../../utils/formatters'
import {
  getShopParameterConfigBySlug,
  shopParameterRoutes,
} from '../../constants/shopParameterTypes'
import { PageLoader, PageError } from '../../components/common/PageState'
import Button from '../../components/common/Button'

/**
 * Generic Shop Parameter detail view — read-only display for any parameter type.
 *
 * View flow:
 *   Route /shop-parameters/:paramSlug/view/:id
 *   → useShopParameter(id, prmType) → POST GettST_PrmsByCodeAsync
 *   → detail-card with visible fields (audit + prmType hidden per spec)
 */
export default function ShopParameterDetails() {
  const { paramSlug, id } = useParams()
  const config = getShopParameterConfigBySlug(paramSlug)
  const routes = config ? shopParameterRoutes(config.slug) : null
  const { parameter, loading, error } = useShopParameter(id, config?.prmType)

  if (!config || !routes) {
    return (
      <div className="page">
        <PageError message="Invalid shop parameter type. Please use a valid menu link." />
      </div>
    )
  }

  if (loading) {
    return <PageLoader message={`Loading ${config.label.toLowerCase()}...`} />
  }
  if (error) return <PageError message={error} />
  if (!parameter) return <PageError message="Parameter not found" />

  const fields = [
    { label: 'Parameter Code', value: parameter.PrmCode },
    { label: 'Parameter Name', value: parameter.PrmName },
    { label: 'Is Active', value: formatBoolean(parameter.IsActive) },
    { label: 'Is Locked', value: formatBoolean(parameter.IsLocked) },
  ]

  return (
    <div className="page">
      <header className="page__header page__header--row">
        <div>
          <h1>{config.label} Details</h1>
          <p>{formatText(parameter.PrmName)}</p>
        </div>
        <div className="page__header-actions">
          <Link to={routes.list} className="btn btn--ghost">
            Back to List
          </Link>
          {parameter.IsLocked ? (
            <span
              className="btn btn--primary btn--disabled"
              aria-disabled="true"
              title={`This ${config.label.toLowerCase()} is locked and cannot be edited`}
            >
              Edit {config.label}
            </span>
          ) : (
            <Link to={routes.edit(parameter.PrmCode)}>
              <Button>Edit {config.label}</Button>
            </Link>
          )}
        </div>
      </header>

      <div className="detail-card">
        {fields.map(({ label, value }) => (
          <div key={label} className="detail-card__row">
            <span className="detail-card__label">{label}</span>
            <span className="detail-card__value">{formatText(value)}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
