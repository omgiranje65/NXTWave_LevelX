import React, { useState, useMemo } from 'react';
import { PRODUCTS } from './data/products';
import { StoreProvider, useStore } from './context/StoreContext';
import Navbar from './components/Navbar';
import CategoryStrip from './components/CategoryStrip';
import HeroCarousel from './components/HeroCarousel';
import ProductCarousel from './components/ProductCarousel';
import ProductListing from './components/ProductListing';
import ProductDetailModal from './components/ProductDetailModal';
import CompareModal from './components/CompareModal';
import CartDrawer from './components/CartDrawer';
import AiAssistant from './components/AiAssistant';

function ShopApp() {
  const { aiPicks, toast } = useStore();
  const [view, setView] = useState('home'); // 'home' | 'listing'
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [maxPrice, setMaxPrice] = useState(85000);
  const [minDiscount, setMinDiscount] = useState(0);
  const [minRating, setMinRating] = useState(0);
  const [sortBy, setSortBy] = useState('popularity');
  const [searchQuery, setSearchQuery] = useState('');

  const handleSelectCategory = (categoryId) => {
    setSelectedCategory(categoryId);
    setSelectedBrands([]);
    setView(categoryId === 'all' && !searchQuery.trim() ? 'home' : 'listing');
  };

  const handleGoHome = () => {
    setView('home');
    setSelectedCategory('all');
    setSelectedBrands([]);
    setSearchQuery('');
    setMaxPrice(85000);
    setMinDiscount(0);
    setMinRating(0);
    setSortBy('popularity');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleClearFilters = () => {
    setSelectedCategory('all');
    setSelectedBrands([]);
    setMaxPrice(85000);
    setMinDiscount(0);
    setMinRating(0);
    setSearchQuery('');
  };

  const handleToggleBrand = (brand) => {
    setSelectedBrands((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand]
    );
  };

  const smartphones = useMemo(() => PRODUCTS.filter((p) => p.category === 'Mobiles'), []);
  const electronics = useMemo(
    () => PRODUCTS.filter((p) => p.category === 'Electronics' || p.category === 'Laptops'),
    []
  );
  const fashion = useMemo(() => PRODUCTS.filter((p) => p.category === 'Fashion'), []);

  return (
    <div className="app-shell">
      <Navbar
        products={PRODUCTS}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSearchSubmit={() => setView('listing')}
        onGoHome={handleGoHome}
      />

      <CategoryStrip
        selectedCategory={selectedCategory}
        onSelectCategory={handleSelectCategory}
      />

      <main className="main-content">
        <div className="container">
          {view === 'home' ? (
            <>
              <HeroCarousel onBannerCta={handleSelectCategory} />

              <ProductCarousel
                title="AI Picks For You"
                badge="✨ Personalized"
                products={aiPicks}
                onViewAll={() => handleSelectCategory('all')}
              />

              <ProductCarousel
                title="Top Deals on Smartphones"
                products={smartphones}
                onViewAll={() => handleSelectCategory('Mobiles')}
              />

              <ProductCarousel
                title="Best of Electronics & Laptops"
                products={electronics}
                onViewAll={() => handleSelectCategory('Electronics')}
              />

              <ProductCarousel
                title="Trending Fashion"
                products={fashion}
                onViewAll={() => handleSelectCategory('Fashion')}
              />
            </>
          ) : (
            <ProductListing
              products={PRODUCTS}
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
              selectedBrands={selectedBrands}
              onToggleBrand={handleToggleBrand}
              maxPrice={maxPrice}
              onMaxPriceChange={setMaxPrice}
              minDiscount={minDiscount}
              onMinDiscountChange={setMinDiscount}
              minRating={minRating}
              onMinRatingChange={setMinRating}
              sortBy={sortBy}
              onSortChange={setSortBy}
              searchQuery={searchQuery}
              onClearFilters={handleClearFilters}
            />
          )}
        </div>
      </main>

      <footer className="footer">
        <div className="container footer-inner">
          <div>
            <strong>My ShoppingBag</strong> — Smart Shopping, Powered by AI.
          </div>
          <div>Free delivery above ₹499 • AI Cart Optimizer • Easy 7-day returns</div>
        </div>
      </footer>

      <ProductDetailModal />
      <CompareModal />
      <CartDrawer />
      <AiAssistant />

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <ShopApp />
    </StoreProvider>
  );
}
