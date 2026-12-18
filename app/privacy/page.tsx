import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy",
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <section className="glass-card p-6 sm:p-8">
        <h1 className="text-2xl font-bold text-slate-800">Privacy Policy</h1>
        <p className="mt-2 text-sm text-slate-600">Last updated: December 15, 2026</p>

        <div className="prose prose-slate mt-6 max-w-none space-y-6 text-sm text-slate-700">
          <section>
            <h2 className="text-lg font-bold text-slate-800">1. Parent-Managed &amp; COPPA-Safe Design</h2>
            <p>
              Growva Junior (Kids Learning App) is built for early-childhood learning under
              parent or guardian supervision. Accounts are created and managed by parents or
              schools. Children only use nicknames and pre-designed avatars—real child photos and
              behavioral advertising profiles are never permitted.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-slate-800">
              2. Anonymous Route &amp; Audience Source Analytics
            </h2>
            <p>
              In production, we use Google Analytics 4 solely for anonymous, non-advertising
              route traffic and audience source analytics to understand how families discover
              and navigate our educational routes.
            </p>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                <strong>No Ads or Cross-Site Tracking:</strong> Google Signals (
                <code>allow_google_signals: false</code>) and ad personalization signals (
                <code>allow_ad_personalization_signals: false</code>) are strictly disabled. We
                do not run programmatic ad networks, remarketing, or cross-site tracking on our
                children&apos;s app.
              </li>
              <li>
                <strong>Internal Learning &amp; Traffic Insights:</strong> We also maintain
                separate first-party aggregate route analytics inside our platform so our team
                can keep educational pages fast and reliable.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-bold text-slate-800">3. Learning Progress &amp; Payments</h2>
            <p>
              Practice stars, reading progress, and child profile preferences are stored securely
              for the parent&apos;s account. Payment proof screenshots submitted for manual
              subscription verification are stored in private access-controlled storage and are
              reviewed only by authorized administrators.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-slate-800">4. Parent Controls &amp; Contact</h2>
            <p>
              Parents can review or manage child profiles and preferences anytime in{" "}
              <Link href="/settings" className="text-indigo-600 hover:underline">
                Settings
              </Link>
              , or reach us through{" "}
              <Link href="/contact" className="text-indigo-600 hover:underline">
                Contact
              </Link>
              .
            </p>
          </section>
        </div>

        <p className="mt-8 text-sm text-slate-500">
          <Link href="/terms" className="text-indigo-600 hover:underline">
            Terms of Service
          </Link>
          {" · "}
          <Link href="/" className="text-indigo-600 hover:underline">
            Back to app
          </Link>
        </p>
      </section>
    </div>
  );
}
