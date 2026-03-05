import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/_public/privacy')({
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <section className="py-24">
      <div className="container mx-auto max-w-3xl px-4">
        <h1 className="text-3xl font-bold">Privacy Policy</h1>
        <p className="mt-4 text-muted-foreground">Last updated: {new Date().toLocaleDateString()}</p>

        <div className="mt-8 space-y-8 text-sm text-muted-foreground">
          <div>
            <h2 className="text-lg font-semibold text-foreground">1. Information We Collect</h2>
            <p className="mt-2">
              We collect information you provide directly: name, email address, and organization details.
              We also collect usage data including IP addresses, browser information, and interaction logs.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-foreground">2. How We Use Your Information</h2>
            <p className="mt-2">
              We use your information to provide and improve our services, process transactions,
              send notifications, and comply with legal obligations.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-foreground">3. Data Retention</h2>
            <p className="mt-2">
              Account data is retained while your account is active. After deletion, personal data
              is purged within 30 days. Audit logs and invoices are retained for 7 years for legal compliance.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-foreground">4. Your Rights (GDPR)</h2>
            <p className="mt-2">
              You have the right to access, export, correct, and delete your personal data.
              You can export all your data from Settings, or request account deletion at any time.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-foreground">5. Contact</h2>
            <p className="mt-2">
              For privacy-related inquiries, contact us at privacy@example.com.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
