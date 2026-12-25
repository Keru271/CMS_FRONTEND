import Link from 'next/link';

export default function CookiesPage() {
  return (
    <main className="max-w-3xl mx-auto px-6 py-12 space-y-6 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
      <Link href="/dashboard" className="text-xs font-medium underline text-slate-900 dark:text-white">
        ← Back to Dashboard
      </Link>
      <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Cookie Policy</h1>
      <p className="text-xs text-slate-500">Last updated: December 25, 2026</p>
      <ul className="list-disc pl-5 space-y-1">
        <li><code>auth_token</code> (Strictly Necessary): Authenticates your merchant CMS session.</li>
        <li><code>miordr_cms_cookie_consent</code> (Strictly Necessary): Stores your consent preferences.</li>
        <li><code>cms_theme</code> (Functional): Remembers light/dark theme choice.</li>
        <li>Optional analytics: Disabled by default until you explicitly opt in.</li>
      </ul>
    </main>
  );
}
