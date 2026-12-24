import { Link } from 'react-router-dom';
import { BRAND_ASSETS, BRAND_IDENTITY } from '@/src/app/brand.ts';
import { BrandMark } from '@/src/components/index.ts';
import { LEARNING_MODULES } from '@/src/features/index.ts';

export function HomePage() {
  return (
    <div className="space-y-8">
      <section className="rounded-lg border border-slate-200 bg-white p-6">
        <BrandMark variant="full" />
        <p className="mt-1 text-sm font-medium text-slate-500">{BRAND_IDENTITY.tagline}</p>
        <h1 className="mt-4 text-xl font-semibold tracking-tight text-slate-900">
          English Learning Platform — Project Foundation
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
          Minimal foundation screen confirming ORVY branding, routing, modular feature structure,
          and local IndexedDB architecture. Official logo assets in{' '}
          <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-700">
            public/assets/brand/
          </code>{' '}
          and final UI components will be integrated in Part 2.
        </p>

        <div className="mt-5 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-3">
          {Object.values(BRAND_ASSETS).map((asset) => (
            <div key={asset.variant} className="rounded-md bg-slate-50 p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-700">
                {asset.variant} slot
              </p>
              <p className="mt-1 font-mono text-xs text-slate-500">{asset.path}</p>
              <p className="mt-1 text-xs text-slate-600">{asset.purpose}</p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="modules-heading" className="space-y-4">
        <h2
          id="modules-heading"
          className="text-sm font-semibold uppercase tracking-wide text-slate-500"
        >
          Registered Learning Modules
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {LEARNING_MODULES.map((module) => (
            <Link
              key={module.id}
              to={module.routePath}
              className="block rounded-lg border border-slate-200 bg-white p-4 transition-colors hover:border-slate-400"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-900">{module.title}</h3>
                <span className="font-mono text-xs text-slate-400">{module.routePath}</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                {module.description}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
