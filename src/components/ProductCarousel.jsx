import React from 'react';
import ProductCard from './ProductCard';

export default function ProductCarousel({ title, badge, products, onViewAll }) {
  return (
    <section className="section-card">
      <div className="section-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <h2 className="section-title">{title}</h2>
          {badge && <span className="section-ai-badge">{badge}</span>}
        </div>
        {onViewAll && (
          <button type="button" className="view-all-btn" onClick={onViewAll}>
            VIEW ALL
          </button>
        )}
      </div>
      <div className="carousel-row">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
