import React, { useState, useEffect } from 'react';
import { HERO_BANNERS } from '../data/products';

export default function HeroCarousel({ onBannerCta }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % HERO_BANNERS.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [paused]);

  const banner = HERO_BANNERS[index];

  const prevSlide = () => setIndex((prev) => (prev - 1 + HERO_BANNERS.length) % HERO_BANNERS.length);
  const nextSlide = () => setIndex((prev) => (prev + 1) % HERO_BANNERS.length);

  return (
    <section
      className="hero-section"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-label="Promotional offers"
    >
      <div className="hero-slide" style={{ background: banner.bg }}>
        <div>
          <span className="hero-eyebrow">{banner.eyebrow}</span>
          <h1 className="hero-title">{banner.title}</h1>
          <p className="hero-subtitle">{banner.subtitle}</p>
          <div className="hero-cta-row">
            <button
              type="button"
              className="hero-cta-btn"
              onClick={() => onBannerCta(banner.category)}
            >
              {banner.cta} →
            </button>
            <span className="hero-badge-pill">{banner.badge}</span>
          </div>
        </div>
        <div className="hero-img-wrap">
          <img src={banner.image} alt={banner.title} />
        </div>
      </div>

      <button type="button" className="hero-arrow prev" onClick={prevSlide} aria-label="Previous banner">
        ‹
      </button>
      <button type="button" className="hero-arrow next" onClick={nextSlide} aria-label="Next banner">
        ›
      </button>

      <div className="hero-dots">
        {HERO_BANNERS.map((b, i) => (
          <button
            key={b.id}
            type="button"
            className={`hero-dot ${i === index ? 'active' : ''}`}
            onClick={() => setIndex(i)}
            aria-label={`Slide ${i + 1}`}
          />
        ))}
      </div>
    </section>
  );
}
