import Link from 'next/link';

export default function RefundsPage() {
  return (
    <main className="max-w-3xl mx-auto px-6 py-12 space-y-6 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
      <Link href="/dashboard" className="text-xs font-medium underline text-slate-900 dark:text-white">
        ← Back to Dashboard
      </Link>
      <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Refund &amp; Cancellation Policy</h1>
      <p className="text-xs text-slate-500">Last updated: December 25, 2026</p>
      <p>
        Cancel your subscription anytime from Billing. Cancellations stop future renewals; verified duplicate or erroneous charges are refunded within 7–10 business days via{' '}
        <a href="mailto:support@miordr.com" className="underline">support@miordr.com</a>.
      </p>
    </main>
  );
}
