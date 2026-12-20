import React from 'react';
import { DEFAULT_OFFERS, formatINR } from '../data/products';
import { generateReviewDigest } from '../services/aiAssistant';
import { useStore } from '../context/StoreContext';

export default function ProductDetailModal() {
  const {
    activeProduct: product,
    closeProductDetail,
    addToCart,
    setCartOpen,
    setCartTab,
    askAiAboutProduct,
  } = useStore();

  if (!product) return null;

  const digest = generateReviewDigest(product);

  const handleBuyNow = () => {
    addToCart(product);
    closeProductDetail();
    setCartTab('cart');
    setCartOpen(true);
  };

  return (
    <div className="modal-backdrop" onClick={closeProductDetail} role="dialog" aria-modal="true">
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="modal-close"
          onClick={closeProductDetail}
          aria-label="Close modal"
        >
          ✕
        </button>

        <div className="modal-img-col">
          <div className="modal-img-wrap">
            <img src={product.image} alt={product.name} />
          </div>

          <div className="modal-cta-row">
            <button type="button" className="btn-add-cart" onClick={() => addToCart(product)}>
              🛒 ADD TO CART
            </button>
            <button type="button" className="btn-buy-now" onClick={handleBuyNow}>
              ⚡ BUY NOW
            </button>
          </div>

          <button
            type="button"
            className="btn-ask-ai"
            onClick={() => askAiAboutProduct(product)}
          >
            ✨ Ask AI About This Product
          </button>
        </div>

        <div className="modal-info-col">
          <div className="modal-meta-top">
            <span className="product-brand">
              {product.brand} • {product.category}
            </span>
            <span className="stock-pill">{product.stock || 'In Stock'}</span>
          </div>

          <h2>{product.name}</h2>

          <div className="rating-row">
            <span className="rating-pill">{product.rating.toFixed(1)} ★</span>
            <span className="rating-count">
              {product.reviewCount.toLocaleString('en-IN')} Ratings &amp; Reviews
            </span>
          </div>

          <div className="modal-price-block">
            <span className="modal-price">{formatINR(product.price)}</span>
            <span className="price-mrp">{formatINR(product.mrp)}</span>
            <span className="price-off">{product.discount}% off</span>
          </div>

          {digest && (
            <div className="ai-digest-box">
              <div className="ai-digest-title">✨ AI Review Digest</div>
              <p className="ai-digest-summary">{digest.summary}</p>
              <div className="ai-digest-grid">
                <div>
                  <strong style={{ color: '#15803d' }}>Pros</strong>
                  <ul>
                    {digest.pros.map((p, i) => (
                      <li key={i}>✓ {p}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <strong style={{ color: '#b45309' }}>Cons</strong>
                  <ul>
                    {digest.cons.map((c, i) => (
                      <li key={i}>• {c}</li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="ai-best-for">
                <strong>Best For:</strong> {digest.bestFor}
              </div>
            </div>
          )}

          <div className="modal-offers">
            <h4>Available Bank &amp; UPI Offers</h4>
            <ul>
              {DEFAULT_OFFERS.map((offer, i) => (
                <li key={i}>{offer}</li>
              ))}
            </ul>
          </div>

          {product.specs && (
            <div className="modal-specs">
              <h4>Key Specifications</h4>
              <table className="specs-table">
                <tbody>
                  {Object.entries(product.specs).map(([k, v]) => (
                    <tr key={k}>
                      <th>{k.replace(/_/g, ' / ')}</th>
                      <td>{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
