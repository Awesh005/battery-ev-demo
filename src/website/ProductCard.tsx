import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { BatteryCharging, Gauge, ShieldCheck, ArrowRight } from 'lucide-react';
import type { Product } from '../types';
import { ProductIllustration } from '../components/Illustrations';
import { cn, formatINR } from '../utils/format';

export const ProductCard: React.FC<{ product: Product }> = ({ product }) => {
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const variant = product.variants[selectedVariantIdx] || product.variants[0];
  const displayPrice = product.offerPrice + (variant?.priceDelta || 0);
  const mrpPrice = product.price + (variant?.priceDelta || 0);
  const totalStock = product.variants.reduce((acc, v) => acc + v.stockQty, 0);
  const discountPct = mrpPrice > displayPrice ? Math.round(((mrpPrice - displayPrice) / mrpPrice) * 100) : 0;

  return (
    <article className="card group flex flex-col overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card">
      <Link
        to={`/products/${product.slug}`}
        className="relative flex aspect-[16/11] items-center justify-center bg-gradient-to-br from-slate-50 via-white to-navy-50/40 p-4"
      >
        <ProductIllustration
          illustrationKey={product.illustrationKey}
          accentHex={variant?.colorHex || '#22C55E'}
          customImageUrl={product.images[0]}
          alt={`${product.name} in ${variant?.name || 'standard finish'}`}
          className="transition-transform duration-300 group-hover:scale-[1.03]"
        />
        {discountPct > 0 && (
          <span className="absolute left-3 top-3 rounded-full bg-volt px-2.5 py-0.5 text-[11px] font-bold text-navy shadow-sm">
            {discountPct}% off
          </span>
        )}
        <span
          className={cn(
            'absolute right-3 top-3 rounded-full px-2.5 py-0.5 text-[11px] font-semibold',
            totalStock === 0
              ? 'bg-rose-100 text-rose-700'
              : totalStock <= 5
                ? 'bg-amber-100 text-amber-800'
                : 'bg-navy/10 text-navy',
          )}
        >
          {totalStock === 0 ? 'Out of stock' : totalStock <= 5 ? `Low stock (${totalStock})` : 'In stock'}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-pulse-700">
              {product.category === 'scooter' ? 'Electric Scooter' : 'Lithium Battery'}
            </p>
            <Link to={`/products/${product.slug}`}>
              <h3 className="mt-0.5 font-display text-lg font-semibold text-navy hover:text-volt-700 transition-colors">
                {product.name}
              </h3>
            </Link>
          </div>
          <div className="text-right shrink-0">
            <p className="tnum font-display text-lg font-bold text-navy">{formatINR(displayPrice)}</p>
            {mrpPrice > displayPrice && (
              <p className="tnum text-xs text-slate-400 line-through">{formatINR(mrpPrice)}</p>
            )}
          </div>
        </div>

        <p className="mt-2 line-clamp-2 text-sm text-slate-600">{product.shortTagline}</p>

        {/* Key metrics */}
        <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-2.5 text-center">
          <div>
            <BatteryCharging className="mx-auto h-3.5 w-3.5 text-volt-600" />
            <p className="mt-0.5 text-[11px] font-semibold text-navy">
              {product.specs.rangeKm ? `${product.specs.rangeKm} km` : product.specs.batteryCapacity.split(' ')[0]}
            </p>
            <p className="text-[10px] text-slate-500">Range</p>
          </div>
          <div className="border-x border-slate-200/80">
            <Gauge className="mx-auto h-3.5 w-3.5 text-pulse-600" />
            <p className="mt-0.5 text-[11px] font-semibold text-navy">
              {product.category === 'scooter' ? `${product.specs.topSpeedKmph} km/h` : `${product.specs.voltageV}V ${product.specs.capacityAh}Ah`}
            </p>
            <p className="text-[10px] text-slate-500">{product.category === 'scooter' ? 'Top speed' : 'Rating'}</p>
          </div>
          <div>
            <ShieldCheck className="mx-auto h-3.5 w-3.5 text-navy" />
            <p className="mt-0.5 text-[11px] font-semibold text-navy">{Math.round(product.warrantyMonths / 12)} Years</p>
            <p className="text-[10px] text-slate-500">Warranty</p>
          </div>
        </div>

        {/* Variant swatches */}
        {product.variants.length > 0 && (
          <div className="mt-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {product.variants.map((v, i) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setSelectedVariantIdx(i)}
                  title={`${v.name} (${v.stockQty} left)`}
                  aria-label={`Select ${v.name}`}
                  className={cn(
                    'h-5 w-5 rounded-full border transition-transform',
                    i === selectedVariantIdx
                      ? 'scale-110 ring-2 ring-navy ring-offset-2 border-white'
                      : 'border-slate-300 hover:scale-105',
                  )}
                  style={{ backgroundColor: v.colorHex }}
                />
              ))}
            </div>
            <span className="truncate text-xs text-slate-500">{variant?.name}</span>
          </div>
        )}

        <div className="mt-5 grid grid-cols-2 gap-2.5 pt-1 mt-auto">
          <Link to={`/products/${product.slug}`} className="btn-outline px-3 py-2 text-xs">
            Details
          </Link>
          <Link
            to={`/book/${product.slug}?variant=${variant?.id || ''}`}
            className="btn-primary px-3 py-2 text-xs"
          >
            Book Now
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
};
