import React from 'react';
import { cn } from '../utils/format';

export const Skeleton: React.FC<{ className?: string }> = ({ className }) => (
  <div className={cn('animate-pulse rounded-xl bg-slate-200/75', className)} />
);
