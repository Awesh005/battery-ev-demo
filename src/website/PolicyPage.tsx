import React from 'react';
import { useAppStore } from '../store/useAppStore';
import { SeoHead } from '../components/SeoHead';
import { formatDate } from '../utils/format';

export const PolicyPage: React.FC<{ slug: 'privacy' | 'terms' | 'refund' }> = ({ slug }) => {
  const policy = useAppStore((s) => s.cms.policies.find((p) => p.slug === slug));

  if (!policy) return null;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <SeoHead title={`${policy.title} — EV SIGMA`} description={`${policy.title} for EV SIGMA PRIVATE LIMITED demo platform.`} />

      <div className="card p-7 sm:p-10">
        <h1 className="font-display text-3xl font-bold text-navy">{policy.title}</h1>
        <p className="mt-1 text-xs text-slate-500">Last updated: {formatDate(policy.updatedAt)} · Editable in Admin → CMS</p>

        <div className="mt-8 space-y-6">
          {policy.sections.map((sec) => (
            <section key={sec.heading}>
              <h2 className="font-display text-base font-semibold text-navy">{sec.heading}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">{sec.body}</p>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
};
