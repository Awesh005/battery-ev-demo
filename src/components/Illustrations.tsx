import React from 'react';
import type { Product } from '../types';
import { cn } from '../utils/format';

export const SCOOTER_MAIN_IMAGE_MAP: Record<string, string> = {
  'sigma-volt': '/images/scooter-grey.png',
  'sigma-sprint': '/images/scooter-bronze.png',
  'sigma-city': '/images/scooter-bronze.png',
  'sigma-cargo': '/images/scooter-grey.png',
};

export const SCOOTER_GALLERY_IMAGES: Array<{ src: string; label: string }> = [
  { src: '/images/scooter-grey.png', label: '3/4 Front View' },
  { src: '/images/scooter-bronze.png', label: 'Side Profile' },
  { src: '/images/scooter-handlebar.jpg', label: 'Handlebar & Controls' },
  { src: '/images/scooter-dashboard.jpg', label: 'Digital TFT Display' },
  { src: '/images/scooter-seat.jpg', label: 'Seat & Body Finish' },
];

export const BATTERY_IMAGE = '/images/battery.jpg';

interface ProductIllustrationProps {
  illustrationKey: Product['illustrationKey'];
  accentHex?: string;
  customImageUrl?: string;
  alt?: string;
  className?: string;
}

/**
 * Renders real product photos for all scooters and batteries.
 * Custom admin-uploaded images always take priority when provided.
 */
export const ProductIllustration: React.FC<ProductIllustrationProps> = ({
  illustrationKey,
  customImageUrl,
  alt = 'EV SIGMA product',
  className,
}) => {
  if (customImageUrl) {
    return (
      <img
        src={customImageUrl}
        alt={alt}
        className={cn('h-full w-full object-contain rounded-xl select-none', className)}
        draggable={false}
      />
    );
  }

  if (illustrationKey.startsWith('bat-')) {
    return (
      <img
        src={BATTERY_IMAGE}
        alt={alt}
        className={cn('h-full w-full object-contain mix-blend-multiply select-none', className)}
        draggable={false}
      />
    );
  }

  const scooterSrc = SCOOTER_MAIN_IMAGE_MAP[illustrationKey] || '/images/scooter-grey.png';
  return (
    <img
      src={scooterSrc}
      alt={alt}
      className={cn('h-full w-full object-contain mix-blend-multiply select-none', className)}
      draggable={false}
    />
  );
};
