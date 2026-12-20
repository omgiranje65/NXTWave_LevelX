import React from 'react';
import { CATEGORIES } from '../data/products';

export default function CategoryStrip({ selectedCategory, onSelectCategory }) {
  return (
    <nav className="category-strip" aria-label="Product categories">
      <div className="container category-list">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            className={`category-item ${selectedCategory === cat.id ? 'active' : ''}`}
            onClick={() => onSelectCategory(cat.id)}
          >
            <span className="category-emoji" aria-hidden="true">
              {cat.icon}
            </span>
            <span className="category-name">{cat.name}</span>
            <span className="category-sub">{cat.subtitle}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}
