import React from 'react';
import { formatINR } from '../data/products';
import { generateComparisonVerdict } from '../services/aiAssistant';
import { useStore } from '../context/StoreContext';

export default function CompareModal() {
  const { compareProducts, compareOpen, setCompareOpen, toggleCompare, addToCart } = useStore();

  if (!compareOpen) return null;

  const verdict = generateComparisonVerdict(compareProducts);

  const specKeys = Array.from(
    new Set(compareProducts.flatMap((p) => Object.keys(p.specs || {})))
  );

  return (
    <div className="modal-backdrop" onClick={() => setCompareOpen(false)} role="dialog" aria-modal="true">
      <div className="compare-modal" onClick={(e) => e.stopPropagation()}>
        <div className="compare-header">
          <h3>⚖️ Side-by-Side AI Comparison ({compareProducts.length}/3)</h3>
          <button type="button" className="modal-close" style={{ position: 'static' }} onClick={() => setCompareOpen(false)}>
            ✕
          </button>
        </div>

        {compareProducts.length < 2 ? (
          <div className="empty-state">
            <h4>Select at least 2 products to compare</h4>
            <p>Click the ⚖ icon on any product card or inside the AI Copilot.</p>
          </div>
        ) : (
          <>
            {verdict && (
              <div className="ai-verdict-banner">
                <div className="ai-verdict-title">✨ AI Comparison Verdict</div>
                <div className="ai-verdict-pills">
                  <span>💎 Best Value: <strong>{verdict.bestValue.brand}</strong></span>
                  <span>⭐ Top Rated: <strong>{verdict.bestRated.brand}</strong></span>
                  <span>💸 Best Budget: <strong>{verdict.bestBudget.brand}</strong></span>
                </div>
              </div>
            )}

            <div className="compare-table-wrap">
              <table className="compare-table">
                <thead>
                  <tr>
                    <th>Feature</th>
                    {compareProducts.map((p) => (
                      <th key={p.id}>
                        <div className="cmp-head-card">
                          <img src={p.image} alt={p.name} />
                          <div className="cmp-name">{p.name}</div>
                          <button
                            type="button"
                            className="remove-btn"
                            onClick={() => toggleCompare(p)}
                          >
                            Remove
                          </button>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th>Price</th>
                    {compareProducts.map((p) => (
                      <td key={p.id}>
                        <strong>{formatINR(p.price)}</strong>{' '}
                        <span className="price-off">{p.discount}% off</span>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th>Rating</th>
                    {compareProducts.map((p) => (
                      <td key={p.id}>
                        <span className="rating-pill">{p.rating.toFixed(1)} ★</span>
                      </td>
                    ))}
                  </tr>
                  {specKeys.map((key) => (
                    <tr key={key}>
                      <th>{key.replace(/_/g, ' / ')}</th>
                      {compareProducts.map((p) => (
                        <td key={p.id}>{p.specs?.[key] || '—'}</td>
                      ))}
                    </tr>
                  ))}
                  <tr>
                    <th>Action</th>
                    {compareProducts.map((p) => (
                      <td key={p.id}>
                        <button
                          type="button"
                          className="card-add-btn"
                          onClick={() => addToCart(p)}
                        >
                          🛒 Add to Cart
                        </button>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
