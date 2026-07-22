import { Link, useParams } from 'react-router-dom'
import { useStore } from '../../hooks/useStores'
import { ROUTES, storeRoutes } from '../../constants/routes'
import { StoreFormFields } from './StoreFormFields'
import { PageLoader, PageError } from '../../components/common/PageState'
import Button from '../../components/common/Button'
import { formatText } from '../../utils/formatters'

/**
 * Store detail view — read-only form controls, no Save button.
 *
 * View flow:
 *   /setups/stores/view/:id → useStore → GettSC_IMStoreByCodeAsync
 */
export default function StoreDetails() {
  const { id } = useParams()
  const { store, loading, error } = useStore(id)

  if (loading) return <PageLoader message="Loading store..." />
  if (error) return <PageError message={error} />

  return (
    <div className="page">
      <header className="page__header page__header--row">
        <div>
          <h1>Store Details</h1>
          <p>{formatText(store.StoreName)}</p>
        </div>
        <div className="page__header-actions">
          <Link to={ROUTES.STORES} className="btn btn--ghost">
            Back to List
          </Link>
          {store.IsLocked ? (
            <span
              className="btn btn--primary btn--disabled"
              aria-disabled="true"
              title="This store is locked and cannot be edited"
            >
              Edit Store
            </span>
          ) : (
            <Link to={storeRoutes.edit(store.StoreCode)}>
              <Button>Edit Store</Button>
            </Link>
          )}
        </div>
      </header>

      <div className="form-card">
        <StoreFormFields
          formData={store}
          errors={{}}
          onChange={() => {}}
          readOnly
        />
      </div>
    </div>
  )
}
