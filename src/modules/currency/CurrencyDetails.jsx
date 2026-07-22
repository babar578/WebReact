import { Link, useParams } from 'react-router-dom'
import { useCurrency } from '../../hooks/useCurrencies'
import { formatBoolean, formatDate, formatNumber, formatText } from '../../utils/formatters'
import { ROUTES, currencyRoutes } from '../../constants/routes'
import { PageLoader, PageError } from '../../components/common/PageState'
import Button from '../../components/common/Button'

/**
 * Currency detail view — read-only display of a single currency.
 *
 * View flow:
 *   Route /setups/currency/view/:id
 *   → useCurrency(id) → POST GettST_CurByCodeAsync
 *   → detail-card with visible fields only (audit fields hidden per spec)
 */
export default function CurrencyDetails() {
  const { id } = useParams()
  const { currency, loading, error } = useCurrency(id)

  if (loading) return <PageLoader message="Loading currency..." />
  if (error) return <PageError message={error} />

  const fields = [
    { label: 'Currency Code', value: currency.CurCode },
    { label: 'Currency Name', value: currency.CurName },
    { label: 'Currency Abbreviation', value: currency.CurAbbr },
    { label: 'Exchange Rate', value: formatNumber(currency.ExRate) },
    { label: 'Exchange Rate Date', value: formatDate(currency.ExRateDate) },
    { label: 'Is Active', value: formatBoolean(currency.IsActive) },
    { label: 'Is Locked', value: formatBoolean(currency.IsLocked) },
  ]

  return (
    <div className="page">
      <header className="page__header page__header--row">
        <div>
          <h1>Currency Details</h1>
          <p>{formatText(currency.CurName)}</p>
        </div>
        <div className="page__header-actions">
          <Link to={ROUTES.CURRENCIES} className="btn btn--ghost">
            Back to List
          </Link>
          {currency.IsLocked ? (
            <span
              className="btn btn--primary btn--disabled"
              aria-disabled="true"
              title="This currency is locked and cannot be edited"
            >
              Edit Currency
            </span>
          ) : (
            <Link to={currencyRoutes.edit(currency.CurCode)}>
              <Button>Edit Currency</Button>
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
