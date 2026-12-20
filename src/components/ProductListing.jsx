import React, { useMemo } from 'react';
import { CATEGORIES, formatINR } from '../data/products';
import { searchByNaturalLanguage } from '../services/aiAssistant';
import ProductCard from './ProductCard';

const SORT_OPTIONS = [
  { id: 'popularity', label: 'Popularity' },
  { id: 'price_asc', label: 'Price Low-to-High' },
  { id: 'price_desc', label: 'Price High-to-Low' },
  { id: 'discount', label: 'Highest Discount' },
  { id: 'rating', label: 'Best Rated' },
];

export default function ProductListing({
  products,
  selectedCategory,
  onCategoryChange,
  selectedBrands,
  onToggleBrand,
  maxPrice,
  onMaxPriceChange,
  minDiscount,
  onMinDiscountChange,
  minRating,
  onMinRatingChange,
  sortBy,
  onSortChange,
  searchQuery,
  onClearFilters,
}) {
  const allBrands = useMemo(
    () => Array.from(new Set(products.map((p) => p.brand))).sort(),
    [products]
  );

  const { filteredProducts, aiIntentNote } = useMemo(() => {
    const q = searchQuery.trim();
    let pool = products;
    let note = '';

    if (q) {
      const nl = searchByNaturalLanguage(q, products);
      if (nl.matched.length > 0 && nl.results.length > 0) {
        pool = nl.results;
        note = `AI Intent Match: ${nl.matched.join(' • ')}`;
      } else {
        const lower = q.toLowerCase();
        pool = products.filter((p) =>
          `${p.name} ${p.brand} ${p.category} ${p.tags.join(' ')}`.toLowerCase().includes(lower)
        );
      }
    }

    const list = pool.filter((p) => {
      if (selectedCategory !== 'all' && p.category !== selectedCategory) return false;
      if (selectedBrands.length > 0 && !selectedBrands.includes(p.brand)) return false;
      if (p.price > maxPrice) return false;
      if (minDiscount > 0 && p.discount < minDiscount) return false;
      if (minRating > 0 && p.rating < minRating) return false;
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'price_asc') sorted.sort((a, b) => a.price - b.price);
    else if (sortBy === 'price_desc') sorted.sort((a, b) => b.price - a.price);
    else if (sortBy === 'discount') sorted.sort((a, b) => b.discount - a.discount);
    else if (sortBy === 'rating') sorted.sort((a, b) => b.rating - a.rating);
    else sorted.sort((a, b) => b.popularity - a.popularity);

    return { filteredProducts: sorted, aiIntentNote: note };
  }, [products, selectedCategory, selectedBrands, maxPrice, minDiscount, minRating, searchQuery, sortBy]);

  return (
    <div className="listing-layout">
      <aside className="filters-sidebar">
        <div className="filters-head">
          <h3>Smart Filters</h3>
          <button type="button" className="clear-filters-btn" onClick={onClearFilters}>
            CLEAR ALL
          </button>
        </div>

        <div className="filter-group">
          <div className="filter-group-title">Category</div>
          {CATEGORIES.map((cat) => (
            <label key={cat.id} className="filter-option">
              <input
                type="radio"
                name="category"
                checked={selectedCategory === cat.id}
                onChange={() => onCategoryChange(cat.id)}
              />
              <span>{cat.name}</span>
            </label>
          ))}
        </div>

        <div className="filter-group">
          <div className="filter-group-title">Price Range</div>
          <input
            type="range"
            className="price-range-slider"
            min="500"
            max="85000"
            step="500"
            value={maxPrice}
            onChange={(e) => onMaxPriceChange(Number(e.target.value))}
          />
          <div className="price-range-labels">
            <span>₹500</span>
            <strong>Up to {formatINR(maxPrice)}</strong>
          </div>
        </div>

        <div className="filter-group">
          <div className="filter-group-title">Discount</div>
          {[0, 20, 30, 40].map((d) => (
            <label key={d} className="filter-option">
              <input
                type="radio"
                name="discount"
                checked={minDiscount === d}
                onChange={() => onMinDiscountChange(d)}
              />
              <span>{d === 0 ? 'All Discounts' : `${d}% or more`}</span>
            </label>
          ))}
        </div>

        <div className="filter-group">
          <div className="filter-group-title">Customer Ratings</div>
          <label className="filter-option">
            <input
              type="checkbox"
              checked={minRating === 4}
              onChange={(e) => onMinRatingChange(e.target.checked ? 4 : 0)}
            />
            <span>4★ &amp; above</span>
          </label>
          <label className="filter-option">
            <input
              type="checkbox"
              checked={minRating === 4.5}
              onChange={(e) => onMinRatingChange(e.target.checked ? 4.5 : 0)}
            />
            <span>4.5★ &amp; above</span>
          </label>
        </div>

        <div className="filter-group">
          <div className="filter-group-title">Brand</div>
          <div className="brand-scroll">
            {allBrands.map((brand) => (
              <label key={brand} className="filter-option">
                <input
                  type="checkbox"
                  checked={selectedBrands.includes(brand)}
                  onChange={() => onToggleBrand(brand)}
                />
                <span>{brand}</span>
              </label>
            ))}
          </div>
        </div>
      </aside>

      <section className="listing-main">
        <div className="listing-toolbar">
          <div>
            <span className="listing-results-title">
              {selectedCategory === 'all' ? 'All Products' : selectedCategory}
            </span>
            <span className="listing-results-count">
              ({filteredProducts.length} product{filteredProducts.length !== 1 ? 's' : ''})
            </span>
            {aiIntentNote && <div className="ai-intent-pill">✨ {aiIntentNote}</div>}
          </div>

          <div className="sort-bar">
            <span className="sort-label">Sort By</span>
            {SORT_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={`sort-chip ${sortBy === opt.id ? 'active' : ''}`}
                onClick={() => onSortChange(opt.id)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="empty-state">
            <div style={{ fontSize: 38 }}>🔍</div>
            <h4>No matching products found</h4>
            <p>Try adjusting your filters or clearing your search query.</p>
          </div>
        ) : (
          <div className="products-grid">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
