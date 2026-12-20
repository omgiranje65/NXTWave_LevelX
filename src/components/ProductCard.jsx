import React from 'react';
import { formatINR } from '../data/products';
import { useStore } from '../context/StoreContext';

const FALLBACK_IMG =
  'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80';

export default function ProductCard({ product }) {
  const {
    wishlistIds,
    compareIds,
    toggleWishlist,
    toggleCompare,
    openProductDetail,
    addToCart,
  } = useStore();

  const isWished = wishlistIds.includes(product.id);
  const isCompared = compareIds.includes(product.id);

  return (
    <article className="product-card">
      {product.discount >= 25 && (
        <span className="product-discount-badge">{product.discount}% OFF</span>
      )}

      <div className="card-top-actions">
        <button
          type="button"
          className={`icon-pill ${isWished ? 'active-wish' : ''}`}
          onClick={() => toggleWishlist(product)}
          aria-label="Toggle wishlist"
          title="Save to Wishlist"
        >
          {isWished ? '♥' : '♡'}
        </button>
        <button
          type="button"
          className={`icon-pill ${isCompared ? 'active-cmp' : ''}`}
          onClick={() => toggleCompare(product)}
          aria-label="Toggle compare"
          title="Compare side-by-side"
        >
          ⚖
        </button>
      </div>

      <div className="product-img-box" onClick={() => openProductDetail(product)}>
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src = FALLBACK_IMG;
          }}
        />
      </div>

      <span className="product-brand">{product.brand}</span>
      <h3 className="product-title" onClick={() => openProductDetail(product)}>
        {product.name}
      </h3>

      <div className="rating-row">
        <span className="rating-pill">{product.rating.toFixed(1)} ★</span>
        <span className="rating-count">({product.reviewCount.toLocaleString('en-IN')})</span>
      </div>

      <div className="price-row">
        <span className="price-current">{formatINR(product.price)}</span>
        <span className="price-mrp">{formatINR(product.mrp)}</span>
        <span className="price-off">{product.discount}% off</span>
      </div>

      <button type="button" className="card-add-btn" onClick={() => addToCart(product)}>
        🛒 Add to Cart
      </button>
    </article>
  );
}
