import Link from 'next/link';

export default function TermsPage() {
  return (
    <main className="max-w-3xl mx-auto px-6 py-12 space-y-6 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
      <Link href="/dashboard" className="text-xs font-medium underline text-slate-900 dark:text-white">
        ← Back to Dashboard
      </Link>
      <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Terms &amp; Conditions</h1>
      <p className="text-xs text-slate-500">Last updated: December 25, 2026</p>
      <p>
        By using the <strong>Miordr</strong> CMS Dashboard, you agree to these terms.
      </p>
      <section className="space-y-2">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Merchant Responsibilities</h2>
        <ul className="list-disc pl-5 space-y-1">
          <li>Publish accurate Privacy, Terms, Refund, and Shipping policies on every storefront.</li>
          <li>Do not publish fake reviews, deceptive discounts, or unsubstantiated product claims.</li>
          <li>Ensure all uploaded media, logos, and product photos are properly licensed.</li>
          <li>Obtain valid consent before sending promotional emails, SMS, or WhatsApp messages.</li>
        </ul>
      </section>
      <section className="space-y-2">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Governing Law</h2>
        <p>Governed by the laws of India, courts in Tamil Nadu, India. Contact: support@miordr.com.</p>
      </section>
    </main>
  );
}
