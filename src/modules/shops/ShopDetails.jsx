import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useShop } from '../../hooks/useShops'
import { glAccountLookupService } from '../../services/glAccountLookupService'
import { shopLookupService } from '../../services/shopLookupService'
import { ROUTES, shopRoutes } from '../../constants/routes'
import { ShopFormFields } from './ShopFormFields'
import { PageLoader, PageError } from '../../components/common/PageState'
import Button from '../../components/common/Button'
import { formatText } from '../../utils/formatters'

/**
 * Shop detail view — read-only form controls, no Save button.
 *
 * View flow:
 *   /setups/shops/view/:id → useShop → GettST_ShopsByCodeAsync
 */
export default function ShopDetails() {
  const { id } = useParams()
  const { shop, loading, error } = useShop(id)
  const [glAccountOptions, setGlAccountOptions] = useState([])
  const [parentShopOptions, setParentShopOptions] = useState([])

  useEffect(() => {
    glAccountLookupService.getGlAccounts().then(setGlAccountOptions).catch(() => setGlAccountOptions([]))
    shopLookupService
      .getParentShopOptions({ excludeShopCode: id })
      .then(setParentShopOptions)
      .catch(() => setParentShopOptions([]))
  }, [id])

  if (loading) return <PageLoader message="Loading shop..." />
  if (error) return <PageError message={error} />

  return (
    <div className="page">
      <header className="page__header page__header--row">
        <div>
          <h1>Shop Details</h1>
          <p>{formatText(shop.ShopName)}</p>
        </div>
        <div className="page__header-actions">
          <Link to={ROUTES.SHOPS} className="btn btn--ghost">
            Back to List
          </Link>
          {shop.IsLocked ? (
            <span
              className="btn btn--primary btn--disabled"
              aria-disabled="true"
              title="This shop is locked and cannot be edited"
            >
              Edit Shop
            </span>
          ) : (
            <Link to={shopRoutes.edit(shop.ShopCode)}>
              <Button>Edit Shop</Button>
            </Link>
          )}
        </div>
      </header>

      <div className="form-card">
        <ShopFormFields
          formData={shop}
          errors={{}}
          onChange={() => {}}
          readOnly
          glAccountOptions={glAccountOptions}
          parentShopOptions={parentShopOptions}
        />
      </div>
    </div>
  )
}
