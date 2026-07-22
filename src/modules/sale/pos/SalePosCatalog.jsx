import { formatNumber } from '../../../utils/formatters'

function ProductTile({ item, onSelect }) {
  const price = Number(item.pricePurchase) || 0
  const initial = String(item.name || '?').trim().charAt(0).toUpperCase()

  return (
    <button type="button" className="pos-tile" onClick={() => onSelect(item)}>
      <div className="pos-tile__image" aria-hidden>
        {initial}
      </div>
      <div className="pos-tile__body">
        <span className="pos-tile__name" title={item.name}>
          {item.name}
        </span>
        <span className="pos-tile__code">{item.code}</span>
        <span className="pos-tile__price">{formatNumber(price)}</span>
      </div>
    </button>
  )
}

export default function SalePosCatalog({
  categories,
  activeCategory,
  onCategoryChange,
  search,
  onSearchChange,
  items,
  loading,
  error,
  onSelectProduct,
}) {
  return (
    <div className="pos-catalog">
      <nav className="pos-catalog__rail" aria-label="Product categories">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`pos-catalog__cat${activeCategory === cat ? ' pos-catalog__cat--active' : ''}`}
            onClick={() => onCategoryChange(cat)}
          >
            {cat}
          </button>
        ))}
      </nav>

      <div className="pos-catalog__main">
        <div className="pos-catalog__search-wrap">
          <input
            type="search"
            className="pos-catalog__search"
            placeholder="Search products by name or item number…"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            autoComplete="off"
          />
        </div>

        {loading && <p className="pos-catalog__status">Loading products…</p>}
        {error && <p className="pos-catalog__status pos-catalog__status--error">{error}</p>}

        {!loading && !error && items.length === 0 && (
          <p className="pos-catalog__status">No products match your search.</p>
        )}

        <div className="pos-catalog__grid">
          {items.map((item) => (
            <ProductTile key={item.code} item={item} onSelect={onSelectProduct} />
          ))}
        </div>
      </div>
    </div>
  )
}
