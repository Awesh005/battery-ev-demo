import React, { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, RotateCcw } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import type { ProductCategory } from '../types';
import { ProductCard } from './ProductCard';
import { EmptyState } from '../components/EmptyState';
import { SeoHead } from '../components/SeoHead';
import { formatINR } from '../utils/format';

export const ProductsPage: React.FC<{ defaultCategory?: ProductCategory | 'all' }> = ({
  defaultCategory = 'all',
}) => {
  const products = useAppStore((s) => s.products);
  const [category, setCategory] = useState<ProductCategory | 'all'>(defaultCategory);
  const [search, setSearch] = useState('');
  const [maxPrice, setMaxPrice] = useState(140000);
  const [minRange, setMinRange] = useState(0);
  const [sort, setSort] = useState<'featured' | 'price_asc' | 'price_desc' | 'range_desc'>('featured');

  // Sync if route changes between /scooters and /batteries
  React.useEffect(() => {
    setCategory(defaultCategory);
  }, [defaultCategory]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => {
      if (!p.published) return false;
      if (category !== 'all' && p.category !== category) return false;
      if (p.offerPrice > maxPrice) return false;
      if ((p.specs.rangeKm || 0) < minRange) return false;
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !p.shortTagline.toLowerCase().includes(q) &&
        !p.specs.batteryCapacity.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    if (sort === 'price_asc') return [...list].sort((a, b) => a.offerPrice - b.offerPrice);
    if (sort === 'price_desc') return [...list].sort((a, b) => b.offerPrice - a.offerPrice);
    if (sort === 'range_desc') return [...list].sort((a, b) => (b.specs.rangeKm || 0) - (a.specs.rangeKm || 0));
    return list;
  }, [products, category, search, maxPrice, minRange, sort]);

  const heading =
    category === 'scooter'
      ? 'Electric Scooters'
      : category === 'battery'
        ? 'Lithium Battery Packs'
        : 'All EV SIGMA Products';

  const resetFilters = () => {
    setSearch('');
    setMaxPrice(140000);
    setMinRange(0);
    setSort('featured');
    setCategory(defaultCategory);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <SeoHead
        title={`${heading} — EV SIGMA`}
        description={`Browse and compare EV SIGMA ${heading.toLowerCase()} with transparent prices, range, capacity, and instant online booking.`}
      />

      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-bold text-navy">{heading}</h1>
          <p className="mt-1 text-sm text-slate-600">
            Showing {filtered.length} published {filtered.length === 1 ? 'model' : 'models'}. Prices update live with Admin changes.
          </p>
        </div>

        {/* Category segmented buttons */}
        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
          {([
            ['all', 'All'],
            ['scooter', 'Scooters'],
            ['battery', 'Batteries'],
          ] as const).map(([val, label]) => (
            <button
              key={val}
              type="button"
              onClick={() => setCategory(val)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                category === val ? 'bg-navy text-white' : 'text-slate-600 hover:text-navy'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Filter bar */}
      <div className="card mb-8 grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-4">
          <label className="label" htmlFor="prod-search">Search model or capacity</label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="prod-search"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="e.g., Volt, Cargo, 60V 40Ah"
              className="input pl-9"
            />
          </div>
        </div>

        <div className="lg:col-span-3">
          <label className="label" htmlFor="price-range">
            Max price: <span className="tnum font-bold text-navy">{formatINR(maxPrice)}</span>
          </label>
          <input
            id="price-range"
            type="range"
            min={20000}
            max={140000}
            step={5000}
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            className="w-full accent-volt"
          />
        </div>

        <div className="lg:col-span-2">
          <label className="label" htmlFor="min-range">Min range</label>
          <select
            id="min-range"
            value={minRange}
            onChange={(e) => setMinRange(Number(e.target.value))}
            className="input"
          >
            <option value={0}>Any range</option>
            <option value={70}>70+ km</option>
            <option value={100}>100+ km</option>
            <option value={125}>125+ km</option>
          </select>
        </div>

        <div className="lg:col-span-2">
          <label className="label" htmlFor="sort-select">Sort by</label>
          <select
            id="sort-select"
            value={sort}
            onChange={(e) => setSort(e.target.value as typeof sort)}
            className="input"
          >
            <option value="featured">Featured</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="range_desc">Highest Range</option>
          </select>
        </div>

        <div className="lg:col-span-1">
          <button
            type="button"
            onClick={resetFilters}
            className="btn-outline w-full px-3"
            title="Reset filters"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<SlidersHorizontal className="h-6 w-6" />}
          title="No matching models found"
          description="Try raising the max price filter or clearing your search query."
          action={
            <button type="button" onClick={resetFilters} className="btn-primary">
              Reset Filters
            </button>
          }
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
};
