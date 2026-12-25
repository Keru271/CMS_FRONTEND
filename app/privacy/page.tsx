import Link from 'next/link';

export default function PrivacyPolicyPage() {
  return (
    <main className="max-w-3xl mx-auto px-6 py-12 space-y-6 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
      <Link href="/dashboard" className="text-xs font-medium underline text-slate-900 dark:text-white">
        ← Back to Dashboard
      </Link>
      <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Privacy Policy</h1>
      <p className="text-xs text-slate-500">Last updated: December 25, 2026</p>
      <p>
        <strong>Miordr</strong> collects merchant account details, store configuration, and operational logs to deliver the multi-tenant commerce CMS. We process end-customer data solely on your behalf as a data processor.
      </p>
      <section className="space-y-2">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Third-Party Integrations</h2>
        <p>
          Optional integrations you activate (Mailgun, custom SMTP, Wati, Meta WhatsApp, Twilio, Shiprocket, Razorpay, Stripe, Google OAuth) receive data only as required for the workflows you configure.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Data Rights (DPDP Act 2023 &amp; GDPR)</h2>
        <p>
          Request access, correction, export, or deletion by emailing{' '}
          <a href="mailto:support@miordr.com" className="underline">support@miordr.com</a>.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Contact &amp; Grievance Redressal</h2>
        <p>
          Miordr · Tamil Nadu, India ·{' '}
          <a href="mailto:support@miordr.com" className="underline">support@miordr.com</a>.
        </p>
      </section>
    </main>
  );
}
