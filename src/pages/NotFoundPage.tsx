import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-[#111821]">
      <p className="font-mono text-xs font-medium tracking-wider text-slate-500 dark:text-slate-400">
        404
      </p>
      <h1 className="mt-2 font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
        Page not found
      </h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
        The requested route does not exist in ORVY.
      </p>
      <div className="mt-6">
        <Link
          to="/dashboard"
          className="inline-flex min-h-10 items-center rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
        >
          Return to Dashboard
        </Link>
      </div>
    </section>
  );
}
